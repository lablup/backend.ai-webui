#!/usr/bin/env node
/**
 * Move the `@lablup/ui-common` / `@lablup/ui-common-cli` catalog pins together.
 *
 *   node scripts/ui-common-pin.mjs <dist-tag|version>  # canary, latest, pr-78, 0.2.0
 *   node scripts/ui-common-pin.mjs local [dir]         # tarballs packed from a checkout
 *   node scripts/ui-common-pin.mjs --check             # exit 1 on a preview or local pin
 *   node scripts/ui-common-pin.mjs --check --allow-preview  # exit 1 on a local pin only
 *   node scripts/ui-common-pin.mjs --check --release [pnpm-workspace.yaml]
 *                                                     # exit 1 unless plain X.Y.Z
 *
 * A pin installs, runs `ui-common upgrade` when the version moved forward
 * (from the old pin, or for a canary or preview from just below the release it
 * leads to; `upgradePlan`), and regenerates both UI-COMMON agent blocks. A `pr-<n>` preview or a
 * local pin is for verifying an unmerged ui-common change and must not reach
 * main; `--check` (CI, verify.sh) enforces that. A stable webui tag pins a
 * plain X.Y.Z ui-common release, not a canary or a prerelease;
 * `--check --release` (create-release, which passes a release branch's
 * workspace file) enforces that. A check that cannot read the pins exits 2,
 * not 1. pnpm refuses `file:` in a catalog, so a local pin is an `overrides`
 * block a registry pin removes.
 * Flow: .claude/skills/ui-common-change/SKILL.md.
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORKSPACE = join(ROOT, "pnpm-workspace.yaml");
export const PACKAGES = ["@lablup/ui-common", "@lablup/ui-common-cli"];
const LOCAL_MARKER =
  "  # ui-common-pin local: a local ui-common build. Never commit this block.";

/** [start, end) of a top-level `key:` mapping's body. */
function section(text, key) {
  const head = new RegExp(`^${key}:\\n`, "m").exec(text);
  if (!head) return null;
  const start = head.index + head[0].length;
  const next = /^\S/m.exec(text.slice(start));
  return [start, next ? start + next.index : text.length];
}

function entryPattern(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  return new RegExp(`^(  "${escaped}": )(.+)$`, "m");
}

function unquote(value) {
  return value.trim().replace(/^"(.*)"$/, "$1");
}

/** The two catalog pins in pnpm-workspace.yaml text. */
export function readPins(text) {
  const [start, end] = section(text, "catalog") ?? [0, 0];
  const body = text.slice(start, end);
  return PACKAGES.map((name) => {
    const match = entryPattern(name).exec(body);
    if (!match) {
      throw new Error(`pnpm-workspace.yaml: no catalog pin for ${name}`);
    }
    return unquote(match[2]);
  });
}

/** `specs` in PACKAGES order. */
export function writePins(text, specs) {
  const [start, end] = section(text, "catalog");
  const body = PACKAGES.reduce(
    (out, name, i) => out.replace(entryPattern(name), `$1${specs[i]}`),
    text.slice(start, end),
  );
  return text.slice(0, start) + body + text.slice(end);
}

/** The local-build overrides, or null when there are none. */
export function readLocal(text) {
  const range = section(text, "overrides");
  if (!range || !text.slice(...range).includes(LOCAL_MARKER)) return null;
  const body = text.slice(...range);
  return PACKAGES.map((name) =>
    unquote(entryPattern(name).exec(body)?.[2] ?? ""),
  );
}

/** Replace (specs) or remove (null) the local-build overrides. */
export function writeLocal(text, specs) {
  const patterns = PACKAGES.map((name) => entryPattern(name));
  let out = text;
  const range = section(out, "overrides");
  if (range) {
    const body = out
      .slice(...range)
      .split("\n")
      .filter(
        (line) => line !== LOCAL_MARKER && !patterns.some((p) => p.test(line)),
      )
      .join("\n");
    out = out.slice(0, range[0]) + body + out.slice(range[1]);
  }
  if (!specs) return out;
  const block = [
    LOCAL_MARKER,
    ...PACKAGES.map((name, i) => `  "${name}": "${specs[i]}"`),
  ].join("\n");
  const at = section(out, "overrides");
  if (!at) return `${out.trimEnd()}\n\noverrides:\n${block}\n`;
  return `${out.slice(0, at[0])}${block}\n${out.slice(at[0])}`;
}

// `0.2.0-alpha.19.pr-78-…` on a prerelease base, `0.2.1-pr-78-…` on a plain one.
const BUILD = /^(.+?)([.-])(?:canary|pr-(\d+))-\d{14}-([0-9a-f]+)$/;

/** A canary or preview build's parts, or null for anything else. */
export function parseBuild(spec) {
  const m = BUILD.exec(spec);
  if (!m) return null;
  return { base: m[1], separator: m[2], pr: m[3] ?? null, commit: m[4] };
}

export function isExactVersion(spec) {
  return /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(spec);
}

export function isPreview(spec) {
  return !!parseBuild(spec)?.pr;
}

export function isCanary(spec) {
  const build = parseBuild(spec);
  return !!build && !build.pr;
}

/** Why a pin must not merge, or null when it may. */
export function pinProblem(spec) {
  if (/^(file|link):/.test(spec)) {
    return `${spec} is a local build of a ui-common checkout`;
  }
  const build = parseBuild(spec);
  if (build?.pr) {
    return `${spec} is the preview of lablup/ui-common#${build.pr}, which may not have merged`;
  }
  if (!isExactVersion(spec)) {
    return `${spec} is not an exact version`;
  }
  return null;
}

/** Why a pin must not ship in a stable webui release, or null when it may. */
export function releaseProblem(spec) {
  const problem = pinProblem(spec);
  if (problem) return problem;
  const build = parseBuild(spec);
  if (build) {
    return `${spec} is a canary of lablup/ui-common@${build.commit}, not a release`;
  }
  if (!/^\d+\.\d+\.\d+$/.test(spec)) {
    return `${spec} is a prerelease, not a plain X.Y.Z release`;
  }
  return null;
}

/**
 * The version `ui-common upgrade --from` (exclusive) starts after for a pin. A
 * build counts as just below the release it leads to, so the steps keyed at that
 * release run again (registry steps are idempotent): a plain-base build leads to
 * its base (`0.2.1-pr-…` → `0.2.1-0`), a prerelease-base one was cut after a
 * prepare PR bumped to its base (`0.2.0-alpha.22.canary-…` → `0.2.0-alpha.21`).
 */
export function upgradeFrom(spec) {
  const build = parseBuild(spec);
  if (!build) return spec;
  const [core, pre] = build.base.split(/-(.*)/s);
  if (build.separator === "-" || !pre) return `${core}-0`;
  const ids = pre.split(".");
  const last = ids.at(-1);
  if (/^\d+$/.test(last) && Number(last) > 0) {
    return `${core}-${[...ids.slice(0, -1), Number(last) - 1].join(".")}`;
  }
  // `rc.0` → `rc`, which sorts just below it.
  return ids.length > 1 ? `${core}-${ids.slice(0, -1).join(".")}` : `${core}-0`;
}

/**
 * Whether moving the pin from `oldSpec` to `newSpec` runs `ui-common upgrade`:
 * `from` when it does, `reason` when it does not.
 */
export function upgradePlan(oldSpec, newSpec) {
  if (newSpec === oldSpec) {
    return { from: null, reason: "the pin did not move" };
  }
  if (!isExactVersion(oldSpec)) {
    return {
      from: null,
      reason: `the old pin ${oldSpec} is not an exact version to upgrade from`,
    };
  }
  const from = upgradeFrom(oldSpec);
  if (compareVersions(newSpec, from) <= 0) {
    return { from: null, reason: `${newSpec} is not after ${from}` };
  }
  return { from, reason: null };
}

/**
 * The warning a move from `oldSpec` to `newSpec` deserves, or null. A preview
 * replaced by another build of its base may lack the preview's change whatever
 * their build times; otherwise the warning is for a move backwards, where a
 * build stands just below the release it leads to (`upgradeFrom`).
 */
export function pinNote(oldSpec, newSpec) {
  if (newSpec === oldSpec || !isExactVersion(oldSpec)) return null;
  const before = parseBuild(oldSpec);
  const after = parseBuild(newSpec);
  if (before && after && before.base === after.base) {
    if (before.pr && after.pr !== before.pr) {
      return `${newSpec} is not the preview of lablup/ui-common#${before.pr}; make sure it carries that change.`;
    }
    // Same label: the build time orders them.
    return compareVersions(newSpec, oldSpec) < 0
      ? `${newSpec} was built before ${oldSpec}; make sure it carries every change the old pin had.`
      : null;
  }
  return compareVersions(newSpec, upgradeFrom(oldSpec)) <= 0
    ? `${newSpec} sorts before ${oldSpec}; make sure it carries every change the old pin had.`
    : null;
}

/** semver precedence, enough for ui-common's versions. */
export function compareVersions(a, b) {
  const split = (v) => {
    const [core, pre] = v.split(/-(.*)/s);
    return {
      core: core.split(".").map(Number),
      pre: pre ? pre.split(".") : [],
    };
  };
  const x = split(a);
  const y = split(b);
  for (let i = 0; i < 3; i++) {
    if (x.core[i] !== y.core[i]) return x.core[i] - y.core[i];
  }
  if (!x.pre.length || !y.pre.length) return y.pre.length - x.pre.length;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    if (p === q) continue;
    const pn = /^\d+$/.test(p);
    const qn = /^\d+$/.test(q);
    if (pn && qn) return Number(p) - Number(q);
    if (pn !== qn) return pn ? -1 : 1;
    return p < q ? -1 : 1;
  }
  return 0;
}

function run(cmd, args, options = {}) {
  console.log(`$ ${cmd} ${args.join(" ")}`);
  return execFileSync(cmd, args, { cwd: ROOT, stdio: "inherit", ...options });
}

function npmView(spec) {
  try {
    const out = execFileSync("npm", ["view", spec, "version", "--json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    const value = out ? JSON.parse(out) : null;
    // A range can match several versions; a dist-tag or an exact version, one.
    return Array.isArray(value) ? value.at(-1) : value;
  } catch {
    return null;
  }
}

function resolveRegistry(target) {
  const version = npmView(`${PACKAGES[0]}@${target}`);
  if (!version) {
    throw new Error(
      `${PACKAGES[0]}@${target} is not published (dist-tag or version)`,
    );
  }
  if (!npmView(`${PACKAGES[1]}@${version}`)) {
    throw new Error(
      `${PACKAGES[1]}@${version} is not published; the two release together`,
    );
  }
  return [version, version];
}

/** The ui-common checkout next to this repository's main worktree. */
function defaultCheckout() {
  const common = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { cwd: ROOT, encoding: "utf8" },
  ).trim();
  return resolve(dirname(common), "..", "ui-common");
}

function packLocal(dir) {
  const checkout = resolve(dir ?? defaultCheckout());
  if (!existsSync(join(checkout, "packages/cli/package.json"))) {
    throw new Error(`${checkout} is not a ui-common checkout`);
  }
  const out = join(ROOT, "node_modules/.cache/ui-common-local");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  run("pnpm", ["run", "build"], { cwd: checkout });
  run("pnpm", ["pack", "--pack-destination", out], { cwd: checkout });
  run("pnpm", ["--filter", PACKAGES[1], "pack", "--pack-destination", out], {
    cwd: checkout,
  });
  const files = readdirSync(out);
  const lib = files.find((f) => /^lablup-ui-common-\d.*\.tgz$/.test(f));
  const cli = files.find((f) => /^lablup-ui-common-cli-.*\.tgz$/.test(f));
  if (!lib || !cli) {
    throw new Error(`packing ${checkout} produced ${files.join(", ")}`);
  }
  return [`file:${join(out, lib)}`, `file:${join(out, cli)}`];
}

/**
 * `mode`: "allow-preview" reports a preview pin instead of failing it
 * (verify.sh, before the PR merges); "release" fails anything but a plain X.Y.Z
 * (a stable tag).
 */
function check(mode, workspace = WORKSPACE) {
  const text = readFileSync(workspace, "utf8");
  const specs = readPins(text);
  const local = readLocal(text);
  const problemOf = mode === "release" ? releaseProblem : pinProblem;
  const problems = [...specs, ...(local ?? [])]
    .map((spec, i) => [PACKAGES[i % 2], problemOf(spec)])
    .filter(([, problem]) => problem);
  if (!problems.length) {
    console.log(
      mode === "release"
        ? `ui-common pins are a release (${specs[0]}).`
        : `ui-common pins are a canary or a release (${specs[0]}).`,
    );
    return 0;
  }
  if (mode === "release") {
    for (const [name, problem] of problems) {
      console.error(`${name}: ${problem}.`);
    }
    console.error(
      "A stable webui release pins a plain X.Y.Z ui-common release: the lowest one " +
        "whose tag contains the pinned commit, released first if none does " +
        '(lablup/ui-common CONTRIBUTING "Releasing"). Pin it with ' +
        "`pnpm run ui-common:pin <version>` (which also drops a local override), then tag.",
    );
    return 1;
  }
  if (mode === "allow-preview" && !local && specs.every(isPreview)) {
    console.log(
      `>> ${problems[0][1]}; CI fails this pin until it is a canary or a release.`,
    );
    return 0;
  }
  for (const [name, problem] of problems) console.error(`${name}: ${problem}.`);
  console.error(
    local
      ? "Run `pnpm run ui-common:pin pr-<N>` (the ui-common PR's preview) before committing."
      : "This pin verifies an unmerged ui-common change; it cannot merge. After the " +
          "ui-common PR merges, run `pnpm run ui-common:pin canary` (or a release) and push.",
  );
  return 1;
}

function pin(target, dir) {
  const before = readFileSync(WORKSPACE, "utf8");
  const [oldSpec] = readPins(before);
  if (target === "local") {
    const specs = packLocal(dir);
    writeFileSync(WORKSPACE, writeLocal(before, specs));
    console.log(`ui-common: ${oldSpec} overridden by ${specs[0]}`);
    run("pnpm", ["install"]);
  } else {
    const specs = resolveRegistry(target);
    writeFileSync(WORKSPACE, writeLocal(writePins(before, specs), null));
    console.log(`ui-common: ${oldSpec} → ${specs[0]}`);
    const note = pinNote(oldSpec, specs[0]);
    if (note) console.log(`Note: ${note}`);
    run("pnpm", ["install"]);
    const { from, reason } = upgradePlan(oldSpec, specs[0]);
    if (!from) {
      console.log(
        `ui-common upgrade skipped: ${reason}. If codemods are due, run ` +
          "`pnpm --prefix ./react exec ui-common upgrade --from <release> src " +
          "../packages/backend.ai-ui/src` with the last release the code was " +
          "written against (not a canary or a preview).",
      );
    } else {
      // backend.ai-ui imports ui-common too; one run covers both sources.
      run("pnpm", [
        "--prefix",
        "./react",
        "exec",
        "ui-common",
        "upgrade",
        "--from",
        from,
        "src",
        "../packages/backend.ai-ui/src",
      ]);
      if (existsSync(join(ROOT, "react/ui-common-upgrade-report.md"))) {
        console.log(
          "Read react/ui-common-upgrade-report.md, then delete it before committing.",
        );
      }
    }
  }
  for (const file of ["../AGENTS.md", "AGENTS.md"]) {
    run("pnpm", ["exec", "ui-common", "agents", "--write", file], {
      cwd: join(ROOT, "react"),
    });
  }
  const after = readFileSync(WORKSPACE, "utf8");
  const problem = pinProblem((readLocal(after) ?? readPins(after))[0]);
  if (problem)
    console.log(`Note: ${problem}; this pin cannot merge (--check).`);
  return 0;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [target, dir, workspace] = process.argv.slice(2);
  const checkModes = [undefined, "--allow-preview", "--release"];
  if (
    !target ||
    (target === "--check" &&
      (!checkModes.includes(dir) || (workspace && dir !== "--release")))
  ) {
    console.error(
      "Usage: node scripts/ui-common-pin.mjs <dist-tag|version> | local [dir] | " +
        "--check [--allow-preview | --release [pnpm-workspace.yaml]]",
    );
    process.exit(2);
  }
  try {
    process.exit(
      target === "--check"
        ? check(dir?.replace(/^--/, ""), workspace)
        : pin(target, dir),
    );
  } catch (error) {
    console.error(
      `ui-common-pin: ${error instanceof Error ? error.message : error}`,
    );
    // A check that could not run is not a verdict on the pin.
    process.exit(target === "--check" ? 2 : 1);
  }
}
