#!/usr/bin/env node
// Decides which versions the docs site publishes, from the release tags and
// the `docs-archive/<minor>` branches on `origin` (ADR 0070).
//
//   node scripts/site-versions.mjs resolve   # amplify.yml, before the build:
//       rewrite `versions:` in this checkout's docs-toolkit.config.yaml
//   node scripts/site-versions.mjs record    # amplify.yml, after the build:
//       write dist/web/site-versions.json, what this build was made from
//   node scripts/site-versions.mjs check   # docs-site-sync.yml: compare that
//       published file with the repository
//   node scripts/site-versions.mjs wait <minutes> <inputs> <time>
//       # docs-site-sync.yml: repeat it until a build that started after <time>
//       matches the repository; <inputs> is an output of `check`
//   node scripts/site-versions.mjs wait-release <tag> <minutes> [completed]
//       # docs-site-sync.yml: wait until the site may show a new release;
//       # `completed` when package.yml has ended
//
// Every command fails instead of guessing when GitHub cannot be read: a failed
// Amplify build keeps the previous site.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse, parseAllDocuments, parseDocument } from "yaml";

const DOCS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_FILE = "docs-toolkit.config.yaml";
const DOCS_PATH = "packages/backend.ai-webui-docs";
const TOOLKIT_PATH = "packages/backend.ai-docs-toolkit";
/**
 * Files on `main` the site is built from, compared as a whole. Two more are
 * compared in part (`readInputs`): `package.json` and `pnpm-lock.yaml`.
 * docs-site-sync.yml lists the same paths; a test keeps the two equal.
 */
export const SITE_INPUTS = [
  DOCS_PATH,
  TOOLKIT_PATH,
  "manifest/backend.ai-webui-black.svg",
  "manifest/backend.ai-webui-white.svg",
  "amplify.yml",
  "customHttp.yml",
  ".github/scripts/lfs",
  ".nvmrc",
];
const PUBLISHED_FILE = "site-versions.json";
const RELEASE_BASE_URL =
  "https://github.com/lablup/backend.ai-webui/releases/download";
/** How long after its web bundle a release may lack PDFs and stay unpublished. */
export const PDF_GRACE_MS = 30 * 60_000;
/** package.yml of older minors makes no small PDFs, so their releases do not wait for them. */
const FIRST_MINOR_WITH_SMALL_PDFS = "26.9";
const NO_BUNDLE = "without its web bundle";

const byNumber = (a, b) => {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  return x[0] - y[0] || x[1] - y[1];
};

/** Stable `vX.Y.Z` tags per minor, newest patch first. */
export function groupStableTags(tags) {
  const patches = new Map();
  for (const tag of tags) {
    const match = /^v(\d+\.\d+)\.(\d+)$/.exec(tag);
    if (!match) continue;
    patches.set(match[1], [...(patches.get(match[1]) ?? []), Number(match[2])]);
  }
  return new Map(
    [...patches].map(([minor, list]) => [
      minor,
      list.sort((a, b) => b - a).map((patch) => `v${minor}.${patch}`),
    ]),
  );
}

/**
 * The `versions:` list to publish.
 *
 * - A stable tag is released once its files are attached (`releaseStatus`).
 * - A minor newer than every listed one is added below `next` once it is
 *   released and has an archive branch.
 * - A listed minor without an archive branch is left out: it has no pages.
 * - Latest is the highest released minor, whatever `latest: true` the
 *   committed list carries.
 * - Every `pdfTag`, the patch version the pages show, is the newest released
 *   tag of the minor, and the release whose PDFs they link.
 *
 * @param {object[]} listed `versions:` as committed
 * @param {{ tags: string[], archives: Map<string, string>,
 *   isReleased: (tag: string) => Promise<boolean> }} remote
 */
export async function resolveVersions(listed, { tags, archives, isReleased }) {
  const stable = groupStableTags(tags);
  const byLabel = new Map(listed.map((v) => [v.label, v]));
  const newestListed = [...byLabel.keys()]
    .filter((label) => label !== "next")
    .sort(byNumber)
    .at(-1);
  const isNew = (minor) => !newestListed || byNumber(minor, newestListed) > 0;

  const newestRelease = async (label) => {
    for (const tag of stable.get(label) ?? []) {
      if (await isReleased(tag)) return { label, pdfTag: tag };
    }
    return { label };
  };
  const added = [...archives.keys()].filter(isNew).sort(byNumber).reverse();
  const kept = [...byLabel.keys()].filter((label) => archives.has(label));
  const minors = (await Promise.all([...added, ...kept].map(newestRelease))).filter(
    ({ label, pdfTag }) => pdfTag || byLabel.has(label),
  );
  const latest = minors
    .filter((v) => v.pdfTag)
    .map((v) => v.label)
    .sort(byNumber)
    .at(-1);
  if (!latest) throw new Error("no minor has a published release and an archive branch");

  return [
    ...listed.filter((v) => v.label === "next").map(({ latest: _, ...next }) => next),
    ...minors.map(({ label, pdfTag }) => ({
      label,
      source: byLabel.get(label)?.source ?? {
        kind: "archive-branch",
        ref: `docs-archive/${label}`,
      },
      ...(label === latest ? { latest: true } : {}),
      ...(pdfTag ? { pdfTag } : {}),
    })),
  ];
}

/** What a site is made from; `record` publishes it and `check` compares it. */
export function describeSite(versions, archives, inputs, pdfs = new Map()) {
  return {
    inputs,
    versions: versions.map(({ label, source, latest, pdfTag }) => ({
      label,
      latest: latest === true,
      pdfTag: pdfTag ?? null,
      pdfs: pdfs.get(label) ?? [],
      archive:
        source.kind === "archive-branch" ? archives.get(label) : null,
    })),
  };
}

/**
 * One line per difference; empty when the published site is current and, with
 * `startedAfter`, comes from a build that started after that time.
 */
export function findDrift(expected, published, startedAfter) {
  if (!Array.isArray(published?.versions)) {
    return [`the site publishes no readable ${PUBLISHED_FILE}`];
  }
  const drift = [];
  const compare = (what, want, got) => {
    if (want !== got) drift.push(`${what}: site has ${got}, expected ${want}`);
  };
  for (const [name, id] of Object.entries(expected.inputs)) {
    compare(`${name} on main`, id, published.inputs?.[name]);
  }
  // `!(>=)`: a missing or unreadable time counts as too old.
  if (startedAfter && !(Date.parse(published.startedAt) >= Date.parse(startedAfter))) {
    drift.push(`build: site started at ${published.startedAt}, expected after ${startedAfter}`);
  }
  const labels = (site) => site.versions.map((v) => v.label).join(", ");
  compare("version list", labels(expected), labels(published));
  for (const want of expected.versions) {
    const got = published.versions.find((v) => v.label === want.label);
    if (!got) continue;
    for (const key of ["latest", "pdfTag", "archive"]) {
      compare(`${want.label} ${key}`, want[key], got[key]);
    }
    const list = ({ pdfs }) => pdfs?.join(", ") || "none";
    compare(`${want.label} PDFs`, list(want), list(got));
  }
  return drift;
}

const git = (...args) =>
  execFileSync("git", args, { cwd: DOCS_ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).trim();

/** Ref name to commit SHA, for the refs on `origin` matching `pattern`. */
function remoteRefs(pattern) {
  const out = git("ls-remote", "--refs", "origin", pattern);
  return out.split("\n").filter(Boolean).map((line) => line.split("\t"));
}

function readRemote() {
  const tags = remoteRefs("refs/tags/v*").map(([, ref]) =>
    ref.replace("refs/tags/", ""),
  );
  const archives = new Map();
  for (const [sha, ref] of remoteRefs("refs/heads/docs-archive/*")) {
    const minor = ref.replace("refs/heads/docs-archive/", "");
    if (/^\d+\.\d+$/.test(minor)) archives.set(minor, sha);
  }
  if (tags.length === 0 || archives.size === 0) {
    throw new Error("origin returned no release tags or no docs-archive branches");
  }
  return {
    tags,
    archives,
    isReleased: async (tag) => (await releaseStatus(tag)) === "ready",
  };
}

/** The PDFs a release can have: a full and a small one per language. */
export function releasePdfs(tag) {
  const { pdfFilenameTemplate, website } = parse(readFileSync(join(DOCS_ROOT, CONFIG_FILE), "utf8"));
  const { languages } = parse(readFileSync(join(DOCS_ROOT, "src", "book.config.yaml"), "utf8"));
  const folder = website.pdfBaseUrl.replaceAll("{tag}", tag);
  return [...languages].sort().flatMap((lang) => {
    const file = pdfFilenameTemplate.replace("{version}", tag).replace("{lang}", lang);
    return [
      { lang, name: lang, url: `${folder}/${file}` },
      { lang, name: `${lang}.min`, isSmall: true, url: `${folder}/${file.replace(/\.pdf$/, ".min.pdf")}` },
    ];
  });
}

/**
 * `ready` when the site may show the release: its web bundle, which package.yml
 * attaches only to a published GitHub Release, and the PDFs its minor makes are attached.
 * PDFs that fail do not hold a release back for longer than PDF_GRACE_MS.
 */
export async function releaseStatus(tag, { readTime = assetTime, now = Date.now() } = {}) {
  const bundledAt = await readTime(
    `${RELEASE_BASE_URL}/${tag}/backend.ai-webui-bundle-${tag.slice(1)}.zip`,
  );
  if (bundledAt === null) return NO_BUNDLE;
  if (!(now - bundledAt < PDF_GRACE_MS)) return "ready";
  const hasSmall = byNumber(tag.slice(1), FIRST_MINOR_WITH_SMALL_PDFS) >= 0;
  const awaited = releasePdfs(tag).filter(({ isSmall }) => hasSmall || !isSmall);
  const times = await Promise.all(awaited.map(({ url }) => readTime(url)));
  return times.includes(null) ? "without all its PDFs" : "ready";
}

/** The names of the PDFs that can be downloaded, by version label. */
async function readAttachedPdfs(versions) {
  const read = async ({ label, pdfTag }) => {
    const pdfs = pdfTag ? releasePdfs(pdfTag) : [];
    const times = await Promise.all(pdfs.map(({ url }) => assetTime(url)));
    return [label, pdfs.filter((_, i) => times[i] !== null).map(({ name }) => name)];
  };
  return new Map(await Promise.all(versions.map(read)));
}

/** Asks three times, and throws unless the answer has an `accepted` status. */
async function request(url, accepted, { fetch = globalThis.fetch, retryMs = 5_000, ...init } = {}) {
  let reason;
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await sleep(retryMs);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000), ...init });
      if (accepted.includes(response.status)) return response;
      reason = `HTTP ${response.status}`;
    } catch (error) {
      reason = error.message;
    }
  }
  throw new Error(`could not read ${url}: ${reason}`);
}

const knownAssets = new Map();
/**
 * When a release asset was attached (NaN if the answer does not say), or null
 * without such an asset. Only a 404 means that; any other failure throws, so an
 * outage never selects an older release.
 */
export async function assetTime(url, options) {
  if (knownAssets.has(url)) return knownAssets.get(url);
  const { status, headers } = await request(url, [200, 404], { method: "HEAD", ...options });
  if (status === 404) return null;
  knownAssets.set(url, Date.parse(headers.get("last-modified")));
  return knownAssets.get(url);
}

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

/** Names the state of `main` a site is built from, whatever its versions are. */
export const hashInputs = ({ inputs }) => sha256(JSON.stringify(inputs));

/**
 * Hash of the packages the docs packages install and of which one uses which,
 * dependencies of dependencies included. Nearly every change to the lockfile
 * is about other packages.
 */
export function hashDocsDependencies(lockfile) {
  // The first document of a two-document lockfile holds pnpm itself.
  const { importers, packages, snapshots } = parseAllDocuments(lockfile).at(-1).toJS();
  const seen = new Set();
  const lines = [];
  const visit = (parent, dependencies = {}) => {
    for (const [name, entry] of Object.entries(dependencies)) {
      const version = entry.version ?? entry;
      if (version.startsWith("link:")) continue;
      // An aliased package is listed under its own name, `npm:` aside.
      const key = [`${name}@${version}`, version].find((k) => k in snapshots);
      if (!key) throw new Error(`pnpm-lock.yaml has no entry for ${name}@${version}`);
      lines.push(`${parent} > ${name}: ${key}`);
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push(`${key} ${JSON.stringify(packages[key.replace(/\(.*$/, "")]?.resolution)}`);
      visit(key, snapshots[key].dependencies);
      visit(key, snapshots[key].optionalDependencies);
    }
  };
  for (const path of [DOCS_PATH, TOOLKIT_PATH]) {
    visit(path, importers[path].dependencies);
    visit(path, importers[path].devDependencies);
  }
  return sha256(lines.sort().join("\n"));
}

/** What the site takes from `commit`, by path. */
function readInputs(commit) {
  const id = (path) => git("rev-parse", `${commit}:${path}`);
  let dependencies;
  try {
    dependencies = hashDocsDependencies(git("show", `${commit}:pnpm-lock.yaml`));
  } catch (error) {
    // A lockfile format this cannot read must not stop deployments.
    console.log(`Comparing the whole pnpm-lock.yaml: ${error.message}`);
    dependencies = id("pnpm-lock.yaml");
  }
  return {
    ...Object.fromEntries(SITE_INPUTS.map((path) => [path, id(path)])),
    "package.json version": JSON.parse(git("show", `${commit}:package.json`)).version,
    "docs packages in pnpm-lock.yaml": dependencies,
  };
}

async function resolveConfig(text) {
  const doc = parseDocument(text);
  const remote = readRemote();
  const versions = await resolveVersions(doc.toJS().versions, remote);
  doc.set("versions", doc.createNode(versions));
  return { doc, versions, archives: remote.archives };
}

async function resolveCommand() {
  const path = join(DOCS_ROOT, CONFIG_FILE);
  const { doc, versions } = await resolveConfig(readFileSync(path, "utf8"));
  writeFileSync(path, doc.toString({ lineWidth: 0 }));
  for (const { label, latest, pdfTag } of versions) {
    console.log(`${label}${latest ? " (latest)" : ""}: ${pdfTag ?? "no release"}`);
  }
}

/**
 * The names of the PDFs that the built pages link, by version label. Read from
 * the pages, because the build leaves out a PDF it could not read.
 */
export function readLinkedPdfs(versions, web) {
  const isLinked = (label) => ({ lang, url }) => {
    const page = join(web, label, lang, "index.html");
    return existsSync(page) && readFileSync(page, "utf8").includes(`href="${url}"`);
  };
  return new Map(
    versions.map(({ label, pdfTag }) => [
      label,
      pdfTag ? releasePdfs(pdfTag).filter(isLinked(label)).map(({ name }) => name) : [],
    ]),
  );
}

function recordCommand() {
  const text = readFileSync(join(DOCS_ROOT, CONFIG_FILE), "utf8");
  const { versions } = parseDocument(text).toJS();
  const archives = new Map();
  for (const { label, source } of versions) {
    if (source.kind !== "archive-branch") continue;
    const worktree = join(DOCS_ROOT, ".docs-archive", source.ref.replaceAll("/", "__"));
    archives.set(label, git("-C", worktree, "rev-parse", "HEAD"));
  }
  const web = join(DOCS_ROOT, "dist", "web");
  const site = {
    // `resolve` wrote the config when it read the releases, before the build.
    startedAt: statSync(join(DOCS_ROOT, CONFIG_FILE)).mtime.toISOString(),
    ...describeSite(versions, archives, readInputs("HEAD"), readLinkedPdfs(versions, web)),
  };
  const out = join(web, PUBLISHED_FILE);
  writeFileSync(out, `${JSON.stringify(site, null, 2)}\n`);
  console.log(`Wrote ${out}`);
}

async function readPublished() {
  const { og } = parseDocument(readFileSync(join(DOCS_ROOT, CONFIG_FILE), "utf8")).toJS();
  const response = await request(`${og.baseUrl}/${PUBLISHED_FILE}`, [200, 404]);
  return response.status === 404 ? null : response.json().catch(() => null);
}

async function readExpected() {
  // `main` can move while `check` waits, so read it again each time. No
  // `--depth`: run locally, that would cut the history of the whole clone.
  git("fetch", "--quiet", "origin", "main");
  const text = git("show", `FETCH_HEAD:${DOCS_PATH}/${CONFIG_FILE}`);
  const { versions, archives } = await resolveConfig(text);
  const pdfs = await readAttachedPdfs(versions);
  return describeSite(versions, archives, readInputs("FETCH_HEAD"), pdfs);
}

/**
 * The drift of the site; empty when it matches any state the repository had
 * since the first reading. Reads until `waitMs` is over, or without it until
 * one reading succeeds, at most three times. Throws when the last reading
 * failed.
 *
 * `waitFor` is the `hashInputs` the build was requested for. When `main` has
 * other inputs, the push that changed them has a run of its own, which may be
 * waiting for this one to end. So the wait then ends without drift, but only
 * after `handoverMs`, longer than a build takes: ending during a healthy build
 * would request the same build twice.
 */
export async function readDrift({
  readExpected,
  readPublished,
  startedAfter,
  waitFor,
  waitMs = 0,
  handoverMs = 10 * 60_000,
  pollMs = 60_000,
}) {
  const start = Date.now();
  const deadline = start + waitMs;
  const seen = [];
  for (let attempt = 1; ; attempt++) {
    const isLast = waitMs > 0 ? Date.now() >= deadline : attempt >= 3;
    try {
      seen.push(await readExpected());
      const published = await readPublished();
      const drifts = seen.map((expected) => findDrift(expected, published, startedAfter));
      if (drifts.some((drift) => drift.length === 0)) return [];
      const mayHandOver = waitFor && Date.now() - start >= handoverMs;
      if (mayHandOver && hashInputs(seen.at(-1)) !== waitFor) {
        console.log("main has changed since the build was requested; its own run takes over.");
        return [];
      }
      if (isLast || waitMs === 0) return drifts.at(-1);
    } catch (error) {
      if (isLast) throw error;
      console.log(`Reading again: ${error.message}`);
    }
    await sleep(pollMs);
  }
}

/** Reports drift, and the inputs it was measured against, as step outputs. */
async function checkCommand() {
  let expected;
  const drift = await readDrift({
    readExpected: async () => (expected = await readExpected()),
    readPublished,
  });
  console.log(drift.length ? drift.join("\n") : "The docs site is current.");
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `stale=${drift.length > 0}\ninputs=${hashInputs(expected)}\n`,
    );
  }
}

async function waitCommand(minutes, waitFor, startedAfter) {
  const drift = await readDrift({
    readExpected,
    readPublished,
    startedAfter,
    waitFor,
    waitMs: minutes * 60_000,
  });
  if (drift.length === 0) return console.log("Nothing left to wait for.");
  console.log(drift.join("\n"));
  throw new Error(`the docs site is still not current after ${minutes} minutes`);
}

/**
 * Waits until a release is `ready`. The end of the wait is no error: the
 * comparison that follows treats the release as every build does. A tag that is
 * not stable never changes the site, and once package.yml has ended (`isOver`)
 * a missing web bundle does not come any more.
 */
export async function waitForRelease(
  tag,
  waitMs,
  { isOver = false, readStatus = releaseStatus, pollMs = 30_000 } = {},
) {
  if (groupStableTags([tag]).size === 0) return false;
  const deadline = Date.now() + waitMs;
  for (;;) {
    const status = await readStatus(tag).catch((error) => error.message);
    console.log(`${tag}: ${status}`);
    if (status === "ready") return true;
    if (Date.now() >= deadline || (isOver && status === NO_BUNDLE)) return false;
    await sleep(pollMs);
  }
}

async function main([command, ...args]) {
  if (command === "resolve" && args.length === 0) return resolveCommand();
  if (command === "record" && args.length === 0) return recordCommand();
  if (command === "check" && args.length === 0) return checkCommand();
  if (command === "wait" && args.length === 3) {
    const [minutes, inputs, startedAfter] = args;
    if (Number(minutes) > 0 && inputs && !Number.isNaN(Date.parse(startedAfter))) {
      return waitCommand(Number(minutes), inputs, startedAfter);
    }
  }
  if (command === "wait-release") {
    const [tag, minutes, action] = args;
    if (tag && Number(minutes) > 0) {
      await waitForRelease(tag, Number(minutes) * 60_000, { isOver: action === "completed" });
      return;
    }
  }
  throw new Error(
    "usage: site-versions.mjs resolve | record | check | " +
      "wait <minutes> <inputs> <time> | wait-release <tag> <minutes> [completed]",
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`ERROR: ${error.message}`);
    process.exit(1);
  });
}
