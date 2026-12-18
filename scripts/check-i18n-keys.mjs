#!/usr/bin/env node
/**
 * check-i18n-keys.mjs — every translation key written as a string literal
 * exists in its English catalog (#11943).
 *
 * A key that is missing from the catalog compiles, lints and renders: the
 * user sees the raw key. English is the fallback language, so a key absent
 * there is absent everywhere.
 *
 *   react/src                  → resources/i18n/en.json
 *   packages/backend.ai-ui/src → packages/backend.ai-ui/src/locale/en.json
 *
 * Checked: the first argument of `t(…)` / `<x>.t(…)` and the `i18nKey`
 * attribute, when it is a string literal (or a `?:` between literals). A name
 * `t` is destructured to (`const { t: translate } = …`) counts as `t`.
 * Skipped: a key built at run time (a template with `${…}`, a variable), a
 * call that passes its own default text, and tests, stories, `*.doc.ts` and
 * generated files.
 *
 *   node scripts/check-i18n-keys.mjs   # exit 1 and file:line per missing key
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SOURCES = [
  { dir: "react/src", catalog: "resources/i18n/en.json" },
  {
    dir: "packages/backend.ai-ui/src",
    catalog: "packages/backend.ai-ui/src/locale/en.json",
  },
];

/**
 * Files left out on purpose, with the reason. An entry whose file is gone
 * fails the check, so the list cannot outlive what it excuses.
 */
const SKIPPED_FILES = {
  // Dead module whose two keys never existed; #11941 deletes it.
  "react/src/components/ActiveAgents.tsx": "#11941 removes this file",
};

const SKIPPED_DIRS = new Set([
  "node_modules",
  "__generated__",
  "__test__",
  "__tests__",
]);
const SKIPPED_NAME = /\.(test|spec|stories)\.[cm]?[jt]sx?$|\.doc\.ts$|\.d\.ts$/;
const SOURCE_NAME = /\.[cm]?[jt]sx?$/;

// i18next's plural forms: `t('key', { count })` reads `key_one`, `key_other`, …
const PLURAL_SUFFIXES = ["zero", "one", "two", "few", "many", "other"];

/** The value at a dotted key path, or undefined. */
export function lookup(catalog, key) {
  let node = catalog;
  for (const part of key.split(".")) {
    if (node === null || typeof node !== "object" || !Object.hasOwn(node, part))
      return undefined;
    node = node[part];
  }
  return node;
}

/** Why `key` does not resolve to a string in `catalog`, or null when it does. */
export function missingReason(catalog, key) {
  const value = lookup(catalog, key);
  if (typeof value === "string") return null;
  if (
    PLURAL_SUFFIXES.some(
      (suffix) => typeof lookup(catalog, `${key}_${suffix}`) === "string",
    )
  )
    return null;
  return value === undefined ? "not in" : "a group of keys, not a string, in";
}

/** The string literals an expression can evaluate to; [] when built at run time. */
function literalKeys(node) {
  if (!node) return [];
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return [node];
  if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isNonNullExpression(node)
  )
    return literalKeys(node.expression);
  if (ts.isConditionalExpression(node))
    return [...literalKeys(node.whenTrue), ...literalKeys(node.whenFalse)];
  return [];
}

/** `t('key', 'Default text')` and `t('key', { defaultValue })` render the default. */
function passesDefault(arg) {
  if (!arg) return false;
  if (ts.isStringLiteral(arg) || ts.isTemplateLiteral(arg)) return true;
  return (
    ts.isObjectLiteralExpression(arg) &&
    arg.properties.some(
      (p) =>
        p.name && ts.isIdentifier(p.name) && p.name.text === "defaultValue",
    )
  );
}

/** `t`, plus the local names it is destructured to: `{ t: translate }`. */
function translateNames(source) {
  const names = new Set(["t"]);
  const visit = (node) => {
    if (
      ts.isBindingElement(node) &&
      node.propertyName &&
      ts.isIdentifier(node.propertyName) &&
      node.propertyName.text === "t" &&
      ts.isIdentifier(node.name)
    )
      names.add(node.name.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/** Literal translation keys in one source file: [{ key, line }]. */
export function collectKeys(fileName, text) {
  // Parsing is the cost; a file with neither token has nothing to find.
  if (!/\bt\b|i18nKey/.test(text)) return [];
  const source = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    false,
    /x$/.test(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const names = translateNames(source);
  const isTranslate = (callee) =>
    ts.isIdentifier(callee)
      ? names.has(callee.text)
      : ts.isPropertyAccessExpression(callee) && callee.name.text === "t";
  const found = [];
  const add = (node) => {
    for (const literal of literalKeys(node)) {
      if (literal.text === "") continue;
      const { line } = source.getLineAndCharacterOfPosition(
        literal.getStart(source),
      );
      found.push({ key: literal.text, line: line + 1 });
    }
  };
  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      isTranslate(node.expression) &&
      !passesDefault(node.arguments[1])
    ) {
      add(node.arguments[0]);
    } else if (
      ts.isJsxAttribute(node) &&
      node.name.getText(source) === "i18nKey" &&
      node.initializer
    ) {
      add(
        ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer,
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function sourceFiles(dir) {
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(path.join(ROOT, current), {
      withFileTypes: true,
    })) {
      const rel = `${current}/${entry.name}`;
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) walk(rel);
      } else if (
        SOURCE_NAME.test(entry.name) &&
        !SKIPPED_NAME.test(entry.name) &&
        !Object.hasOwn(SKIPPED_FILES, rel)
      ) {
        files.push(rel);
      }
    }
  };
  walk(dir);
  return files.sort();
}

function main() {
  const problems = [];
  let keyCount = 0;
  let fileCount = 0;

  for (const [file, reason] of Object.entries(SKIPPED_FILES)) {
    if (!fs.existsSync(path.join(ROOT, file)))
      problems.push(
        `${file}: listed in SKIPPED_FILES (${reason}) but the file is gone — remove the entry from scripts/check-i18n-keys.mjs`,
      );
  }

  for (const { dir, catalog } of SOURCES) {
    const entries = JSON.parse(
      fs.readFileSync(path.join(ROOT, catalog), "utf8"),
    );
    for (const file of sourceFiles(dir)) {
      const keys = collectKeys(
        file,
        fs.readFileSync(path.join(ROOT, file), "utf8"),
      );
      if (keys.length > 0) fileCount += 1;
      keyCount += keys.length;
      for (const { key, line } of keys) {
        const reason = missingReason(entries, key);
        if (reason)
          problems.push(`${file}:${line}: '${key}' is ${reason} ${catalog}`);
      }
    }
  }

  if (problems.length > 0) {
    console.error(problems.join("\n"));
    console.error(
      `\n${problems.length} problem(s). Add the key to the English catalog (and the other languages), or fix the key in the code.`,
    );
    process.exit(1);
  }
  console.log(
    `>> ${keyCount} literal translation keys in ${fileCount} files checked against the English catalogs`,
  );
}

// realpath: Node resolves symlinks in import.meta.url but not in argv[1].
if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main();
