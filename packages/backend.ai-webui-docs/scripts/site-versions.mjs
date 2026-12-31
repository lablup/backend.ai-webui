#!/usr/bin/env node
// Decides which versions the docs site publishes, from the release tags and
// the `docs-archive/<minor>` branches on `origin` (ADR 0070).
//
//   node scripts/site-versions.mjs resolve   # amplify.yml, before the build:
//       rewrite `versions:` in this checkout's docs-toolkit.config.yaml
//   node scripts/site-versions.mjs record    # amplify.yml, after the build:
//       write dist/web/site-versions.json, what this build was made from
//   node scripts/site-versions.mjs check   # docs-site-sync.yml:
//       compare that published file with the repository
//   node scripts/site-versions.mjs check --wait-minutes N --started-after TIME
//       wait for a build that started after TIME and matches the repository
//
// Every command fails instead of guessing when GitHub cannot be read: a failed
// Amplify build keeps the previous site.

import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseDocument } from "yaml";

const DOCS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_FILE = "docs-toolkit.config.yaml";
const DOCS_PATH = "packages/backend.ai-webui-docs";
const TOOLKIT_PATH = "packages/backend.ai-docs-toolkit";
const PUBLISHED_FILE = "site-versions.json";
const RELEASE_BASE_URL =
  "https://github.com/lablup/backend.ai-webui/releases/download";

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
 * - A stable tag is released once its web bundle can be downloaded:
 *   package.yml attaches it only to a published GitHub Release.
 * - A minor newer than every listed one is added below `next` once it is
 *   released and has an archive branch.
 * - A listed minor without an archive branch is left out: it has no pages.
 * - Latest is the highest released minor, whatever `latest: true` the
 *   committed list carries.
 * - Every `pdfTag`, the patch version the pages show, is the newest released
 *   tag of the minor. The name dates from when the pages linked PDFs.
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
export function describeSite(versions, archives, trees) {
  return {
    trees,
    versions: versions.map(({ label, source, latest, pdfTag }) => ({
      label,
      latest: latest === true,
      pdfTag: pdfTag ?? null,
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
  for (const [name, tree] of Object.entries(expected.trees)) {
    compare(`${name} on main`, tree, published.trees?.[name]);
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
  }
  return drift;
}

const git = (...args) =>
  execFileSync("git", args, { cwd: DOCS_ROOT, encoding: "utf8" }).trim();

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
    isReleased: (tag) =>
      assetExists(`${RELEASE_BASE_URL}/${tag}/backend.ai-webui-bundle-${tag.slice(1)}.zip`),
  };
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

const knownAssets = new Set();
/**
 * GitHub redirects to an asset that exists and answers 404 for one that does
 * not. Any other answer throws, so an outage never selects an older release.
 */
export async function assetExists(url, options) {
  if (knownAssets.has(url)) return true;
  const { status } = await request(url, [200, 302, 404], {
    method: "HEAD",
    redirect: "manual",
    ...options,
  });
  if (status !== 404) knownAssets.add(url);
  return status !== 404;
}

const treesAt = (commit) => ({
  docs: git("rev-parse", `${commit}:${DOCS_PATH}`),
  toolkit: git("rev-parse", `${commit}:${TOOLKIT_PATH}`),
});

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

function recordCommand() {
  const text = readFileSync(join(DOCS_ROOT, CONFIG_FILE), "utf8");
  const { versions } = parseDocument(text).toJS();
  const archives = new Map();
  for (const { label, source } of versions) {
    if (source.kind !== "archive-branch") continue;
    const worktree = join(DOCS_ROOT, ".docs-archive", source.ref.replaceAll("/", "__"));
    archives.set(label, git("-C", worktree, "rev-parse", "HEAD"));
  }
  const site = {
    // `resolve` wrote the config when it read the releases, before the build.
    startedAt: statSync(join(DOCS_ROOT, CONFIG_FILE)).mtime.toISOString(),
    ...describeSite(versions, archives, treesAt("HEAD")),
  };
  const out = join(DOCS_ROOT, "dist", "web", PUBLISHED_FILE);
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
  return describeSite(versions, archives, treesAt("FETCH_HEAD"));
}

/**
 * The drift of the site; empty when it matches any state the repository had
 * since the first reading, because a later push starts a build of its own.
 * Reads until `waitMs` is over, or without it until one reading succeeds, at
 * most three times. Throws when the last reading failed.
 */
export async function readDrift({
  readExpected,
  readPublished,
  startedAfter,
  waitMs = 0,
  pollMs = 60_000,
}) {
  const deadline = Date.now() + waitMs;
  const seen = [];
  for (let attempt = 1; ; attempt++) {
    const isLast = waitMs > 0 ? Date.now() >= deadline : attempt >= 3;
    try {
      seen.push(await readExpected());
      const published = await readPublished();
      const drifts = seen.map((expected) => findDrift(expected, published, startedAfter));
      if (drifts.some((drift) => drift.length === 0)) return [];
      if (isLast || waitMs === 0) return drifts.at(-1);
    } catch (error) {
      if (isLast) throw error;
      console.log(`Reading again: ${error.message}`);
    }
    await sleep(pollMs);
  }
}

/** Without `--wait-minutes`, reports drift as an output; with it, fails on drift. */
async function checkCommand(waitMinutes, startedAfter) {
  const waitMs = waitMinutes * 60_000;
  const drift = await readDrift({ readExpected, readPublished, startedAfter, waitMs });
  console.log(drift.length ? drift.join("\n") : "The docs site is current.");
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `stale=${drift.length > 0}\n`);
  }
  if (waitMinutes > 0 && drift.length > 0) {
    throw new Error(`the docs site is still not current after ${waitMinutes} minutes`);
  }
}

async function main([command, flag, value, timeFlag, time]) {
  if (command === "resolve") return resolveCommand();
  if (command === "record") return recordCommand();
  if (command === "check" && flag === undefined) return checkCommand(0);
  if (
    command === "check" &&
    flag === "--wait-minutes" &&
    Number(value) > 0 &&
    timeFlag === "--started-after" &&
    !Number.isNaN(Date.parse(time))
  ) {
    return checkCommand(Number(value), time);
  }
  throw new Error(
    "usage: site-versions.mjs resolve | record | check [--wait-minutes N --started-after TIME]",
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`ERROR: ${error.message}`);
    process.exit(1);
  });
}
