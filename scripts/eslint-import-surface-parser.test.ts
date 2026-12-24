import { ESLint } from "eslint";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";

// react's lint hands `import-x/no-unused-modules` a cached, pruned tree of each
// importer file (ADR 0058). The rule must read the same module facts from it
// as from the full parse — an import-x upgrade that reads a new field fails here.
const reactDir = path.resolve(import.meta.dirname, "../react");
const importX = path.join(reactDir, "node_modules/eslint-plugin-import-x/lib");
const load = (file: string) => import(pathToFileURL(file).href);
const RULE = "import-x/no-unused-modules";

const serialize = (facts: unknown) =>
  JSON.stringify(facts ?? null, (_key, value) =>
    typeof value === "function"
      ? undefined
      : value instanceof Map || value instanceof Set
        ? [...value]
        : value,
  );

it("gives import-x the same module facts as the full parse", async () => {
  process.env.IMPORT_SURFACE_CACHE_FILE = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), "import-surface-")),
    "cache.json",
  );
  const { analyzeAstModule } = await load(
    path.join(importX, "core/ast-module.js"),
  );
  const { hasDeprecationMarker } = await load(
    path.join(importX, "core/module-doc.js"),
  );
  const { listFiles } = await load(
    path.join(importX, "utils/list-files-with-node-fs.js"),
  );

  const anchor = path.join(reactDir, "src/routes.tsx");
  const config = await new ESLint({ cwd: reactDir }).calculateConfigForFile(
    anchor,
  );
  const surface = config.settings["import-x/parsers-next"];
  expect(surface).toHaveLength(1);
  const context = (settings: object) => ({
    settings,
    languageOptions: config.languageOptions,
    parserOptions: config.languageOptions.parserOptions,
    cwd: reactDir,
    filename: anchor,
    physicalFilename: anchor,
  });
  const cached = context(config.settings);
  const full = context({ ...config.settings, "import-x/parsers-next": [] });

  const files: string[] = listFiles(
    config.rules[RULE][1].src,
    config.settings["import-x/extensions"],
  ).filter(
    (file: string) =>
      !file.includes("node_modules") &&
      surface[0].extensions.includes(path.extname(file)),
  );
  expect(files.length).toBeGreaterThan(1000);

  const differs = (file: string, content: string) => {
    const docs = hasDeprecationMarker(content, config.settings);
    const facts = (ctx: object) =>
      serialize(analyzeAstModule(file, content, { ...ctx, path: file }, docs));
    return facts(cached) !== facts(full);
  };
  expect(
    files.filter((file) => differs(file, fs.readFileSync(file, "utf8"))),
  ).toEqual([]);

  // Shapes the tree may not hold today.
  const snippets = [
    "const L = lazy(() => import('./routes'));\nexport default memo(L);",
    "import x from './routes';\nexport default { limit: 10n, re: /a/, x };",
    "export default 10n;",
    "const L = () => import('./routes');\nexport default connect(L)(memo)(L);",
    "export default [f(a)(b), import('./routes')];",
    "export const a = wrap(() => import(`./${name}`));\nexport * as ns from './routes';",
    "import type { A } from './routes';\nexport const { b, c: [d] } = make(A);",
  ];
  expect(snippets.filter((content) => differs(anchor, content))).toEqual([]);
}, 120_000);
