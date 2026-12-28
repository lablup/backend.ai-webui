/**
 * Two source files that become the same page: a strict build must fail, and a
 * `--no-strict` build (the deployment) must name both files.
 */
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import type { ResolvedDocConfig } from "./config.js";
import { generateWebsite } from "./website-generator.js";

const roots: string[] = [];

function makeProject(paths: string[], files = paths): ResolvedDocConfig {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-duplicate-pages-"));
  roots.push(root);
  const write = (rel: string, content: string) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("package.json", '{"name":"fixture","version":"1.2.3"}');
  write(
    "docs-toolkit.config.yaml",
    "title: Fixture\ncompany: Fixture Inc.\nsrcDir: src\ndistDir: dist\nversionSource: ./package.json\n",
  );
  write(
    "src/book.config.yaml",
    `title: Fixture\ndescription: A fixture.\nlanguages: [en]\nnavigation:\n  en:\n${paths
      .map((p) => `    - { path: ${p} }\n`)
      .join("")}`,
  );
  for (const file of files) write(`src/en/${file}`, `# ${file}\n`);
  return resolveConfig(loadToolkitConfig(root));
}

describe("generateWebsite — pages with the same address", () => {
  let output: string[];

  beforeEach(() => {
    output = [];
    for (const method of ["log", "warn", "error"] as const) {
      mock.method(console, method, (...args: unknown[]) => {
        output.push(args.join(" "));
      });
    }
    mock.method(process, "exit", (code: number) => {
      throw new Error(`exit ${code}`);
    });
  });
  afterEach(() => {
    mock.restoreAll();
    for (const root of roots.splice(0)) {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  const REPORT = "  portal.html: api/portal.md, guide/portal.md";

  it("fails a strict build and names both files", async () => {
    await assert.rejects(
      generateWebsite(makeProject(["api/portal.md", "guide/portal.md"]), {
        lang: "en",
        strict: true,
      }),
      /exit 1/,
    );
    assert.ok(output.includes(REPORT), output.join("\n"));
  });

  it("only warns without strict", async () => {
    const config = makeProject(["api/portal.md", "guide/portal.md"]);
    await generateWebsite(config, { lang: "en", strict: false });
    assert.ok(output.includes(REPORT), output.join("\n"));
    assert.ok(fs.existsSync(path.join(config.distDir, "web", "index.html")));
  });

  it("passes a strict build when no page would be lost", async () => {
    // One page listed twice, and a second file that does not exist.
    for (const [nav, files] of [
      [["guide/portal.md", "./guide/portal.md"], ["guide/portal.md"]],
      [["api/portal.md", "guide/portal.md"], ["guide/portal.md"]],
    ]) {
      output.length = 0;
      await generateWebsite(makeProject(nav, files), {
        lang: "en",
        strict: true,
      });
      assert.doesNotMatch(output.join("\n"), /same address/);
    }
  });
});
