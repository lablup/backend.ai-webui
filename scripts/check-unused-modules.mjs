#!/usr/bin/env node
// check-unused-modules.mjs — every module under react/src is reached by
// imports from an entry point (ADR 0055). A module only tests, stories or
// fixtures import is unused: delete it with those tests, or list it in
// scripts/unused-modules.allowlist.json with the reason it is loaded another way.
//
//   node scripts/check-unused-modules.mjs          exit 1 on an unused module
//   node scripts/check-unused-modules.mjs --json   the same result as JSON
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const CONFIG = {
  // The tree that is checked.
  srcDir: "react/src",
  tsconfig: "react/tsconfig.json",
  // Where the app starts: react/index.html loads it.
  entryPoints: ["react/src/index.tsx"],
  // Trees outside srcDir whose code imports from it (the e2e suites read
  // helper/webuiSettings and others). Their imports count.
  outsideImporters: ["e2e", "e2e-agent"],
  allowlist: "scripts/unused-modules.allowlist.json",
};

const MODULE_EXT = /\.(?:[cm]?[jt]sx?|css)$/;
// Not checked and never an importer: tests and what exists only for them.
const TEST_ONLY =
  /(?:^|\/)(?:__tests?__|__fixtures__|__mocks__|__snapshots__)\/|\.(?:test|spec|stories)\.[cm]?[jt]sx?$|(?:^|\/)setupTests\.ts$/;
// Not checked: compiler output (Relay artifacts are loaded through the
// `graphql` tag transform, not an import) and ambient declarations.
const NOT_CHECKED =
  /(?:^|\/)__generated__\/|^react\/src\/generated\/|\.d\.[cm]?ts$/;

const toPosix = (p) => p.split(path.sep).join("/");

function walk(absDir) {
  const out = [];
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const abs = path.join(absDir, entry.name);
    if (entry.isDirectory()) out.push(...walk(abs));
    else if (entry.isFile()) out.push(abs);
  }
  return out;
}

function listFiles(root, rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return [];
  return fs.statSync(abs).isDirectory() ? walk(abs) : [abs];
}

function cssImports(text) {
  const specs = [];
  // `@import "x.css"`, `@import url("x.css")` and `@import url(x.css)`.
  const re = /@import\s+(?:url\(\s*)?["']?([^"'()\s;]+)/g;
  for (let m = re.exec(text); m; m = re.exec(text)) specs.push(m[1]);
  return specs;
}

// The specifiers a script imports: `import` and `export … from` declarations,
// `import x = require()`, `import("x")` types, and `import()` / `require()`
// calls whose argument is a string literal. A full parse, because the token
// scan of `ts.preProcessFile` loses its place after a backtick in a regex.
function scriptImports(ts, file, text) {
  const specs = [];
  const literal = (node) => {
    if (node && ts.isStringLiteralLike(node)) specs.push(node.text);
  };
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      literal(node.moduleSpecifier);
    } else if (ts.isImportEqualsDeclaration(node)) {
      if (ts.isExternalModuleReference(node.moduleReference))
        literal(node.moduleReference.expression);
    } else if (ts.isImportTypeNode(node)) {
      if (ts.isLiteralTypeNode(node.argument)) literal(node.argument.literal);
    } else if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (
        callee.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(callee) && callee.text === "require")
      )
        literal(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false));
  return specs;
}

/**
 * @param {object} [options] CONFIG fields, plus `root` (the repository root)
 *   and `allowlistEntries` (skips reading the allowlist file).
 */
export function findUnusedModules(options = {}) {
  const config = { ...CONFIG, ...options };
  const root = options.root ?? ROOT;
  const abs = (rel) => path.join(root, rel);
  const rel = (p) => toPosix(path.relative(root, p));

  const ts = createRequire(path.join(ROOT, "react/package.json"))("typescript");
  const parsed = ts.getParsedCommandLineOfConfigFile(
    abs(config.tsconfig),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  );
  if (!parsed) throw new Error(`cannot read ${config.tsconfig}`);
  const compilerOptions = parsed.options;
  const cache = ts.createModuleResolutionCache(root, (x) => x, compilerOptions);

  const srcAbs = abs(config.srcDir);
  const inSrc = (p) => p.startsWith(srcAbs + path.sep);

  const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();

  // The files inside srcDir a specifier names.
  const resolve = (spec, from) => {
    // Vite suffixes: `./worker?worker`, `./icon.svg?url`.
    const clean = spec.replace(/[?#].*$/, "");
    const targets = [];
    // What TypeScript has no declaration for: stylesheets and other assets.
    // A stylesheet's `@import "x.css"` is relative without the `./`.
    if (clean.startsWith(".") || from.endsWith(".css"))
      targets.push(path.resolve(path.dirname(from), clean));
    const hit = ts.resolveModuleName(
      clean,
      from,
      compilerOptions,
      ts.sys,
      cache,
    ).resolvedModule?.resolvedFileName;
    if (hit) {
      targets.push(path.normalize(hit));
      // TypeScript picks `x.d.ts` over `x.js` and `x.css.d.ts` for `x.css`:
      // the import loads the file the declaration describes.
      const declared = /^(.*)\.d\.[cm]?ts$/.exec(path.normalize(hit))?.[1];
      if (declared) {
        for (const ext of ["", ".js", ".jsx", ".mjs", ".cjs"])
          targets.push(declared + ext);
      }
    }
    return targets.filter((target) => inSrc(target) && isFile(target));
  };

  const importsOf = (file) => {
    const text = fs.readFileSync(file, "utf8");
    const specs = file.endsWith(".css")
      ? cssImports(text)
      : /\.[cm]?[jt]sx?$/.test(file)
        ? scriptImports(ts, file, text)
        : [];
    return specs.flatMap((spec) => resolve(spec, file));
  };

  const reached = new Set();
  const queue = [];
  const reach = (file) => {
    if (reached.has(file)) return;
    reached.add(file);
    queue.push(file);
  };

  for (const entry of config.entryPoints) {
    if (!fs.existsSync(abs(entry)))
      throw new Error(`entry point ${entry} does not exist`);
    reach(abs(entry));
  }
  for (const outside of config.outsideImporters) {
    for (const file of listFiles(root, outside)) {
      if (/\.[cm]?[jt]sx?$/.test(file)) importsOf(file).forEach(reach);
    }
  }
  const followImports = () => {
    while (queue.length > 0) importsOf(queue.pop()).forEach(reach);
  };
  followImports();

  const allowlistEntries =
    options.allowlistEntries ??
    (fs.existsSync(abs(config.allowlist))
      ? JSON.parse(fs.readFileSync(abs(config.allowlist), "utf8")).allow
      : []);
  const allowed = new Map(allowlistEntries.map((entry) => [entry.path, entry]));

  // Something loads an allowlisted file, so what that file imports is loaded
  // too. Kept apart from what imports reach on their own, which decides
  // whether an entry is still needed.
  const reachedByImports = new Set(reached);
  // What each allowlisted file's imports reach, the file itself left out.
  const reachedFromEntry = new Map();
  for (const entry of allowlistEntries) {
    const file = abs(entry.path);
    if (!inSrc(file) || !isFile(file)) continue;
    const seen = new Set();
    const pending = [...importsOf(file)];
    while (pending.length > 0) {
      const next = pending.pop();
      if (next === file || seen.has(next) || reachedByImports.has(next))
        continue;
      seen.add(next);
      pending.push(...importsOf(next));
    }
    reachedFromEntry.set(entry.path, seen);
    reach(file);
  }
  followImports();

  const srcFiles = walk(srcAbs);
  const checked = srcFiles.filter((file) => {
    const r = rel(file);
    return MODULE_EXT.test(r) && !TEST_ONLY.test(r) && !NOT_CHECKED.test(r);
  });

  // Which tests import an unused module: they go with it.
  const testImporters = new Map();
  for (const file of srcFiles) {
    if (!TEST_ONLY.test(rel(file)) || !/\.[cm]?[jt]sx?$/.test(file)) continue;
    for (const target of new Set(importsOf(file))) {
      if (reached.has(target)) continue;
      if (!testImporters.has(target)) testImporters.set(target, []);
      testImporters.get(target).push(rel(file));
    }
  }

  const unused = [];
  const allowedUnused = [];
  for (const file of checked) {
    if (reachedByImports.has(file)) continue;
    const item = {
      path: rel(file),
      tests: (testImporters.get(file) ?? []).sort(),
    };
    if (allowed.has(item.path)) allowedUnused.push(item);
    else if (!reached.has(file)) unused.push(item);
  }

  // An entry that no longer excuses anything is a problem too: it would hide
  // the file the day it does go unused.
  const allowlistProblems = [];
  const allowedUnusedPaths = new Set(allowedUnused.map((item) => item.path));
  for (const entry of allowlistEntries) {
    if (!entry.reason?.trim()) {
      allowlistProblems.push(`${entry.path}: no reason given`);
    } else if (!fs.existsSync(abs(entry.path))) {
      allowlistProblems.push(`${entry.path}: the file does not exist`);
    } else if (!allowedUnusedPaths.has(entry.path)) {
      allowlistProblems.push(
        `${entry.path}: reached by imports or not a checked module, so the entry is not needed`,
      );
    } else {
      // Two entries that import each other both stay: dropping one keeps the pair.
      const file = abs(entry.path);
      const importer = allowlistEntries.find(
        (other) =>
          other.path !== entry.path &&
          reachedFromEntry.get(other.path)?.has(file) &&
          !reachedFromEntry.get(entry.path)?.has(abs(other.path)),
      );
      if (importer)
        allowlistProblems.push(
          `${entry.path}: imported from the allowlisted ${importer.path}, so the entry is not needed`,
        );
    }
  }

  const byPath = (a, b) => a.path.localeCompare(b.path);
  return {
    checked: checked.length,
    unused: unused.sort(byPath),
    allowed: allowedUnused.sort(byPath),
    allowlistProblems,
  };
}

function main() {
  const result = findUnusedModules();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    for (const item of result.unused) {
      const tests =
        item.tests.length > 0
          ? `  (only imported by ${item.tests.join(", ")})`
          : "";
      console.error(`  unused: ${item.path}${tests}`);
    }
    for (const problem of result.allowlistProblems) {
      console.error(`  allowlist: ${problem}`);
    }
    if (result.unused.length > 0) {
      console.error(
        `\n${result.unused.length} module(s) under ${CONFIG.srcDir} are not reached by imports from ${CONFIG.entryPoints.join(", ")}.`,
      );
      console.error(
        "Delete each one together with the tests that import only it, or import it where it is used.",
      );
      console.error(
        `A file loaded without an import (a build input, a path in a config) goes in ${CONFIG.allowlist} with the reason. See docs/adr/0055-unused-module-check-for-react-src.md.`,
      );
    }
    if (result.allowlistProblems.length > 0) {
      console.error(`\nFix the entries above in ${CONFIG.allowlist}.`);
    }
    if (result.unused.length === 0 && result.allowlistProblems.length === 0) {
      console.log(
        `>> ${result.checked} modules under ${CONFIG.srcDir} checked, ${result.allowed.length} allowlisted`,
      );
      console.log("unused modules: none");
    }
  }
  process.exit(
    result.unused.length > 0 || result.allowlistProblems.length > 0 ? 1 : 0,
  );
}

if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
