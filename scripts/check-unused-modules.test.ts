// @ts-nocheck
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { findUnusedModules } from "./check-unused-modules.mjs";

const TSCONFIG = JSON.stringify({
  compilerOptions: {
    module: "esnext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    allowJs: true,
    noEmit: true,
  },
  include: ["src"],
});

let root;

const write = (files) => {
  for (const [rel, text] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text);
  }
};

const check = (allowlistEntries = [], outsideImporters = []) =>
  findUnusedModules({ root, allowlistEntries, outsideImporters });

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "unused-modules-"));
  write({
    "react/tsconfig.json": TSCONFIG,
    "react/src/index.tsx": "import './used';\nimport './index.css';\n",
    "react/src/used.ts": "export const used = 1;\n",
    "react/src/index.css": "@import './theme.css';\n",
    "react/src/theme.css": "",
  });
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("findUnusedModules", () => {
  it("passes a tree where every module is reached from the entry point", () => {
    const result = check();
    expect(result.unused).toEqual([]);
    expect(result.checked).toBe(4);
  });

  it("reports a module only a test imports, and names the test", () => {
    write({
      "react/src/dead.ts": "export const dead = 1;\n",
      "react/src/dead.test.ts": "import { dead } from './dead';\n",
      "react/src/orphan.css": "",
    });
    expect(check().unused).toEqual([
      { path: "react/src/dead.ts", tests: ["react/src/dead.test.ts"] },
      { path: "react/src/orphan.css", tests: [] },
    ]);
  });

  it("reports a module that only another unused module imports", () => {
    write({
      "react/src/dead.ts": "import './deadHelper';\n",
      "react/src/deadHelper.ts": "",
    });
    expect(check().unused.map((item) => item.path)).toEqual([
      "react/src/dead.ts",
      "react/src/deadHelper.ts",
    ]);
  });

  it("follows import(), re-exports and Vite query suffixes", () => {
    write({
      "react/src/used.ts":
        "export * from './reexported';\nexport const Page = () => import('./LazyPage');\nimport worker from './worker?worker';\n",
      "react/src/reexported.ts": "",
      "react/src/LazyPage.tsx": "",
      "react/src/worker.ts": "",
    });
    expect(check().unused).toEqual([]);
  });

  it("follows every form of a stylesheet @import", () => {
    write({
      "react/src/index.css":
        "@import './theme.css';\n@import \"bare.css\";\n@import url(unquoted.css);\n@import url('./quoted.css') screen;\n@import '@scope/pkg/reset.css';\n",
      "react/src/bare.css": "",
      "react/src/unquoted.css": "",
      "react/src/quoted.css": "",
    });
    expect(check().unused).toEqual([]);
  });

  it("finds an import() written after a regex literal that holds a backtick", () => {
    write({
      "react/src/used.ts":
        "const FENCE = /^```/;\nexport const Page = () => import('./LazyPage');\n",
      "react/src/LazyPage.tsx": "",
    });
    expect(check().unused).toEqual([]);
  });

  it("follows only a string-literal import() argument and a type import", () => {
    write({
      "react/src/used.ts":
        "declare const name: string;\nexport const load = () => import('./computed' + name);\nexport type T = typeof import('./typeOnly');\n",
      "react/src/computed.ts": "",
      "react/src/typeOnly.ts": "",
    });
    expect(check().unused.map((item) => item.path)).toEqual([
      "react/src/computed.ts",
    ]);
  });

  it("counts the file a declaration describes as imported", () => {
    write({
      "react/src/used.ts": "import './built';\nimport './built.css';\n",
      "react/src/built.js": "",
      "react/src/built.d.ts": "export {};\n",
      "react/src/built.css": "",
      "react/src/built.css.d.ts": "export {};\n",
    });
    expect(check().unused).toEqual([]);
  });

  it("does not check tests, fixtures, generated output or declarations", () => {
    write({
      "react/src/__tests__/helper.ts": "",
      "react/src/__fixtures__/data.ts": "",
      "react/src/__generated__/Query.graphql.ts": "",
      "react/src/generated/index.json": "{}",
      "react/src/ambient.d.ts": "",
      "react/src/setupTests.ts": "",
    });
    expect(check().unused).toEqual([]);
  });

  it("counts an import from a tree outside the source directory", () => {
    write({
      "react/src/settings.ts": "",
      "e2e/utils/settings.ts": "import '../../react/src/settings';\n",
    });
    expect(check().unused.map((item) => item.path)).toEqual([
      "react/src/settings.ts",
    ]);
    expect(check([], ["e2e"]).unused).toEqual([]);
  });

  it("excuses an allowlisted file and reports an entry that excuses nothing", () => {
    write({ "react/src/buildInput.ts": "" });
    const allowed = check([
      { path: "react/src/buildInput.ts", reason: "read by the build CLI" },
    ]);
    expect(allowed.unused).toEqual([]);
    expect(allowed.allowed.map((item) => item.path)).toEqual([
      "react/src/buildInput.ts",
    ]);
    expect(allowed.allowlistProblems).toEqual([]);

    write({
      "react/src/buildInput.ts": "import './seeds';\n",
      "react/src/seeds.ts": "",
    });
    const withImports = check([
      { path: "react/src/buildInput.ts", reason: "read by the build CLI" },
    ]);
    expect(withImports.unused).toEqual([]);
    expect(withImports.allowlistProblems).toEqual([]);

    const nested = check([
      { path: "react/src/buildInput.ts", reason: "read by the build CLI" },
      { path: "react/src/seeds.ts", reason: "read by the build CLI" },
    ]);
    expect(nested.allowlistProblems).toEqual([
      "react/src/seeds.ts: imported from the allowlisted react/src/buildInput.ts, so the entry is not needed",
    ]);

    const stale = check([
      { path: "react/src/buildInput.ts", reason: " " },
      { path: "react/src/used.ts", reason: "was unused once" },
      { path: "react/src/gone.ts", reason: "was deleted" },
    ]);
    expect(stale.allowlistProblems).toEqual([
      "react/src/buildInput.ts: no reason given",
      "react/src/used.ts: reached by imports or not a checked module, so the entry is not needed",
      "react/src/gone.ts: the file does not exist",
    ]);
  });
});
