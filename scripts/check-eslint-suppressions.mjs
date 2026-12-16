#!/usr/bin/env node
/**
 * ESLint suppressions ratchet (ADR 0054, #11944).
 *
 * Each package's `eslint-suppressions.json` may only shrink: for a rule the
 * base baseline already holds, the rule's total count must not grow. A rule
 * the base holds nothing for is being introduced, which the same change must
 * back with an edit to the package's ESLint config. A shared `no-restricted-*`
 * rule never gets a baseline, and an entry whose file no longer exists fails:
 * ESLint never lints that file, so only `lint:prune` removes it.
 *
 *   node scripts/check-eslint-suppressions.mjs [--base <ref>]
 *
 * Without `--base` only the files themselves are checked.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Package directories that keep a baseline, relative to the repository root. */
export const PACKAGES = ["react", "packages/backend.ai-ui"];

export const BASELINE_FILE = "eslint-suppressions.json";

/** Files whose change can turn a rule on for a package. */
export const CONFIG_PATHS = (pkg) => [
  `${pkg}/eslint.config.js`,
  "packages/eslint-config-bai",
];

/** Core rules that carry several unrelated restrictions under one id. */
const SHARED_RULE = /^no-restricted-/;

/** @returns {string[]} the shape errors of a parsed baseline. */
export function validateBaseline(baseline) {
  if (
    baseline === null ||
    typeof baseline !== "object" ||
    Array.isArray(baseline)
  ) {
    return ["the baseline is not a JSON object"];
  }
  const errors = [];
  for (const [file, rules] of Object.entries(baseline)) {
    if (rules === null || typeof rules !== "object" || Array.isArray(rules)) {
      errors.push(`${file}: not an object of rules`);
      continue;
    }
    for (const [rule, entry] of Object.entries(rules)) {
      if (SHARED_RULE.test(rule)) {
        errors.push(
          `${file} ${rule}: a shared rule cannot have a baseline; give the restriction its own rule id`,
        );
      }
      const count = entry?.count;
      if (!Number.isInteger(count) || count < 1) {
        errors.push(`${file} ${rule}: count must be a positive integer`);
      }
    }
  }
  return errors;
}

/** @returns {Map<string, number>} rule id → total suppressed count. */
export function totalsByRule(baseline) {
  const totals = new Map();
  for (const rules of Object.values(baseline)) {
    for (const [rule, { count }] of Object.entries(rules)) {
      totals.set(rule, (totals.get(rule) ?? 0) + count);
    }
  }
  return totals;
}

/**
 * Compares a package's head baseline with its base baseline.
 *
 * @param {object} base the base branch's baseline (`{}` when it had none)
 * @param {object} head the baseline being checked
 * @param {(file: string) => boolean} fileExists whether a baseline key's file exists
 * @param {boolean} [configChanged] whether the change edits the package's ESLint config
 * @returns {{ errors: string[], grown: string[], introduced: string[], shrunk: string[] }}
 */
export function compareBaselines(base, head, fileExists, configChanged = true) {
  const errors = validateBaseline(head);
  if (errors.length) return { errors, grown: [], introduced: [], shrunk: [] };

  for (const file of Object.keys(head)) {
    if (!fileExists(file)) {
      errors.push(`${file}: the file no longer exists; run lint:prune`);
    }
  }

  const baseTotals = totalsByRule(base);
  const headTotals = totalsByRule(head);
  const grown = [];
  const introduced = [];
  const shrunk = [];
  for (const [rule, total] of headTotals) {
    const before = baseTotals.get(rule);
    if (before === undefined) introduced.push(`${rule}: ${total}`);
    else if (total > before) grown.push(`${rule}: ${before} -> ${total}`);
  }
  for (const [rule, before] of baseTotals) {
    const total = headTotals.get(rule) ?? 0;
    if (total < before) shrunk.push(`${rule}: ${before} -> ${total}`);
  }
  if (introduced.length && !configChanged) {
    for (const line of introduced) {
      errors.push(
        `introduces ${line} without changing the package's ESLint config; fix the violation instead`,
      );
    }
  }
  return { errors, grown, introduced, shrunk };
}

function readJson(text, label) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${label}: not valid JSON (${error.message})`);
  }
}

function readBaseBaseline(ref, path) {
  try {
    const text = execFileSync("git", ["show", `${ref}:${path}`], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return readJson(text, `${ref}:${path}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes("not valid JSON"))
      throw error;
    return {};
  }
}

function configChangedSince(ref, pkg) {
  try {
    execFileSync("git", ["diff", "--quiet", ref, "--", ...CONFIG_PATHS(pkg)], {
      cwd: REPO_ROOT,
      stdio: "ignore",
    });
    return false;
  } catch {
    return true;
  }
}

function main(argv) {
  const baseIndex = argv.indexOf("--base");
  const base = baseIndex === -1 ? "" : (argv[baseIndex + 1] ?? "");
  let failed = false;

  if (base) {
    try {
      execFileSync(
        "git",
        ["rev-parse", "--verify", "--quiet", `${base}^{commit}`],
        {
          cwd: REPO_ROOT,
          stdio: "ignore",
        },
      );
    } catch {
      console.error(`base ref ${base} is not a commit here; fetch it first`);
      process.exit(1);
    }
  }

  for (const pkg of PACKAGES) {
    const path = `${pkg}/${BASELINE_FILE}`;
    const absolute = join(REPO_ROOT, path);
    const head = existsSync(absolute)
      ? readJson(readFileSync(absolute, "utf8"), path)
      : {};
    const baseBaseline = base ? readBaseBaseline(base, path) : head;
    const result = compareBaselines(
      baseBaseline,
      head,
      (file) => existsSync(join(REPO_ROOT, pkg, file)),
      base ? configChangedSince(base, pkg) : true,
    );

    for (const line of result.introduced)
      console.log(`>> ${path}: introduces ${line}`);
    for (const line of result.shrunk)
      console.log(`>> ${path}: shrinks ${line}`);
    for (const line of result.errors) console.error(`${path}: ${line}`);
    for (const line of result.grown) {
      console.error(
        `${path}: grows ${line}. Fix the new violation instead of suppressing it (.claude/rules/eslint-bulk-suppressions.md).`,
      );
    }
    if (result.errors.length || result.grown.length) failed = true;
  }

  if (!base) console.log(">> no base ref given — growth not checked");
  process.exit(failed ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2));
}
