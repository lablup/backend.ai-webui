#!/usr/bin/env node
// Decides which versions the docs site publishes, from the release tags and
// the `docs-archive/<minor>` branches on `origin` (ADR 0070).
//
//   node scripts/site-versions.mjs resolve   # amplify.yml, before the build:
//       rewrite `versions:` in this checkout's docs-toolkit.config.yaml
//   node scripts/site-versions.mjs record    # amplify.yml, after the build:
//       write dist/web/site-versions.json, what this build was made from
//   node scripts/site-versions.mjs check [--wait-minutes N]   # docs-site-sync.yml:
//       compare that published file with the repository
//
// Every command fails instead of guessing when GitHub cannot be read: a failed
// Amplify build keeps the previous site.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseDocument } from "yaml";

const DOCS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_FILE = "docs-toolkit.config.yaml";
const DOCS_PATH = "packages/backend.ai-webui-docs";
const TOOLKIT_PATH = "packages/backend.ai-docs-toolkit";
const PUBLISHED_FILE = "site-versions.json";
// The same URL as `buildPdfReleaseUrl` in the toolkit's website-builder.ts.
const PDF_RELEASE_BASE_URL =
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
 * - A minor newer than every listed one is added below `next` once it has a
 *   stable tag and an archive branch.
 * - Latest is the highest minor that has both, whatever `latest: true` the
 *   committed list carries.
 * - Every `pdfTag` is the newest stable tag of the minor whose PDFs all exist.
 *
 * @param {object[]} listed `versions:` as committed
 * @param {{ tags: string[], archives: Map<string, string>,
 *   hasPdfs: (tag: string) => Promise<boolean> }} remote
 */
export async function resolveVersions(listed, { tags, archives, hasPdfs }) {
  const stable = groupStableTags(tags);
  const newestListed = listed
    .map((v) => v.label)
    .filter((label) => label !== "next")
    .sort(byNumber)
    .at(-1);
  const isReleased = (minor) => stable.has(minor) && archives.has(minor);
  const added = [...archives.keys()]
    .filter(isReleased)
    .filter((minor) => !newestListed || byNumber(minor, newestListed) > 0)
    .sort(byNumber)
    .reverse();

  const next = listed.filter((v) => v.label === "next");
  const minors = [
    ...added.map((minor) => ({
      label: minor,
      source: { kind: "archive-branch", ref: `docs-archive/${minor}` },
    })),
    ...listed.filter((v) => v.label !== "next"),
  ];
  const latest = minors
    .map((v) => v.label)
    .filter(isReleased)
    .sort(byNumber)
    .at(-1);
  if (!latest) throw new Error("no listed minor has a stable tag and an archive branch");

  const withPdfs = async (candidates = []) => {
    for (const tag of candidates) if (await hasPdfs(tag)) return tag;
    return undefined;
  };
  const resolved = await Promise.all(
    minors.map(async ({ label, source }) => {
      const pdfTag = await withPdfs(stable.get(label));
      return {
        label,
        source,
        ...(label === latest ? { latest: true } : {}),
        ...(pdfTag ? { pdfTag } : {}),
      };
    }),
  );
  return [...next, ...resolved];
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
        source.kind === "archive-branch" ? (archives.get(label) ?? null) : null,
    })),
  };
}

/** One line per difference; empty when the published site is current. */
export function findDrift(expected, published) {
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

function readRemote(languages) {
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
  const hasPdfs = async (tag) => {
    for (const lang of languages) {
      const name = `Backend.AI_WebUI_User_Guide_${tag}_${lang}.pdf`;
      if (!(await assetExists(`${PDF_RELEASE_BASE_URL}/${tag}/${name}`))) {
        return false;
      }
    }
    return true;
  };
  return { tags, archives, hasPdfs };
}

const knownAssets = new Set();
/**
 * GitHub redirects to an asset that exists and answers 404 for one that does
 * not. Any other answer throws, so an outage never selects an older release.
 */
export async function assetExists(url, { fetch = globalThis.fetch, retryMs = 5_000 } = {}) {
  if (knownAssets.has(url)) return true;
  let reason;
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await sleep(retryMs);
    try {
      const { status } = await fetch(url, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(15_000),
      });
      if (status === 404) return false;
      if (status === 200 || status === 302) {
        knownAssets.add(url);
        return true;
      }
      reason = `HTTP ${status}`;
    } catch (error) {
      reason = error.message;
    }
  }
  throw new Error(`could not check ${url}: ${reason}`);
}

const treesAt = (commit) => ({
  docs: git("rev-parse", `${commit}:${DOCS_PATH}`),
  toolkit: git("rev-parse", `${commit}:${TOOLKIT_PATH}`),
});

async function resolveConfig(text) {
  const doc = parseDocument(text);
  const config = doc.toJS();
  const remote = readRemote(Object.keys(config.languageLabels));
  const versions = await resolveVersions(config.versions, remote);
  doc.set("versions", doc.createNode(versions));
  return { doc, config, versions, archives: remote.archives };
}

async function resolveCommand() {
  const path = join(DOCS_ROOT, CONFIG_FILE);
  const { doc, versions } = await resolveConfig(readFileSync(path, "utf8"));
  writeFileSync(path, doc.toString({ lineWidth: 0 }));
  for (const { label, latest, pdfTag } of versions) {
    console.log(`${label}${latest ? " (latest)" : ""}: ${pdfTag ?? "no PDFs"}`);
  }
}

function recordCommand() {
  const text = readFileSync(join(DOCS_ROOT, CONFIG_FILE), "utf8");
  const { versions } = parseDocument(text).toJS();
  const archives = new Map();
  for (const { label, source } of versions) {
    if (source.kind !== "archive-branch") continue;
    const worktree = join(
      DOCS_ROOT,
      ".docs-archive",
      source.ref.replaceAll("/", "__"),
    );
    // A version whose archive was not checked out is missing from the site.
    if (existsSync(worktree)) {
      archives.set(label, git("-C", worktree, "rev-parse", "HEAD"));
    }
  }
  const site = {
    builtAt: new Date().toISOString(),
    ...describeSite(versions, archives, treesAt("HEAD")),
  };
  const out = join(DOCS_ROOT, "dist", "web", PUBLISHED_FILE);
  writeFileSync(out, `${JSON.stringify(site, null, 2)}\n`);
  console.log(`Wrote ${out}`);
}

async function fetchPublished(baseUrl) {
  const response = await fetch(`${baseUrl}/${PUBLISHED_FILE}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${baseUrl} answered HTTP ${response.status}`);
  return response.json().catch(() => null);
}

async function currentDrift() {
  // `main` can move while `check` waits, so read it again each time. No
  // `--depth`: run locally, that would cut the history of the whole clone.
  git("fetch", "--quiet", "origin", "main");
  const text = git("show", `FETCH_HEAD:${DOCS_PATH}/${CONFIG_FILE}`);
  const { config, versions, archives } = await resolveConfig(text);
  const expected = describeSite(versions, archives, treesAt("FETCH_HEAD"));
  return findDrift(expected, await fetchPublished(config.og.baseUrl));
}

/** Without `--wait-minutes`, reports drift as an output; with it, fails on drift. */
async function checkCommand(waitMinutes) {
  const deadline = Date.now() + waitMinutes * 60_000;
  let drift = await currentDrift();
  while (drift.length > 0 && Date.now() < deadline) {
    await sleep(60_000);
    drift = await currentDrift();
  }
  console.log(drift.length ? drift.join("\n") : "The docs site is current.");
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `stale=${drift.length > 0}\n`);
  }
  if (waitMinutes > 0 && drift.length > 0) {
    throw new Error(`the docs site is still not current after ${waitMinutes} minutes`);
  }
}

async function main([command, flag, value]) {
  if (command === "resolve") return resolveCommand();
  if (command === "record") return recordCommand();
  if (command === "check" && flag === undefined) return checkCommand(0);
  if (command === "check" && flag === "--wait-minutes" && Number(value) > 0) {
    return checkCommand(Number(value));
  }
  throw new Error("usage: site-versions.mjs resolve | record | check [--wait-minutes N]");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`ERROR: ${error.message}`);
    process.exit(1);
  });
}
