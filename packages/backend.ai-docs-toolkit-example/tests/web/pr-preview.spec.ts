import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "http://preview.test";
const cli = fileURLToPath(
  new URL(
    "../../node_modules/backend.ai-docs-toolkit/bin/docs-toolkit.js",
    import.meta.url,
  ),
);
let root: string;

/* A site whose navigation has a third level. */
test.beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "pr-preview-"));
  const files = {
    "docs-toolkit.config.yaml":
      "title: Guide\nsrcDir: src\nlanguageLabels: { en: English }\n",
    "src/book.config.yaml":
      "title: Guide\nlanguages: [en]\nnavigation:\n  en:\n    - category: Data\n      items:\n        - path: folders.md\n          items:\n            - path: sharing.md\n",
    "src/en/folders.md": "# Folders\n\nText.\n",
    "src/en/sharing.md": "# Sharing\n\nText.\n",
  };
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
  execFileSync(process.execPath, [cli, "build:web", "--lang", "all"], {
    cwd: root,
  });
});

test.afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

test("marks the changed pages in a sidebar with a third level", async ({
  page,
}) => {
  const out = path.join(root, "dist/web");
  const changed = (slug: string, status: string, total: number) => ({
    slug,
    title: slug,
    status,
    counts: { total },
    changes: [],
  });
  const pages = [
    changed("folders", "changed", 3),
    changed("sharing", "new", 1),
  ];
  await page.route(`${SITE}/**`, (route) => {
    const name = new URL(route.request().url()).pathname;
    if (name.endsWith("/changes-manifest.json")) {
      const totals = { pages: pages.length, changes: 4 };
      return route.fulfill({ json: { langs: { en: { totals, pages } } } });
    }
    const file = path.join(out, name);
    return fs.existsSync(file)
      ? route.fulfill({ path: file })
      : route.fulfill({ status: 404 });
  });
  const home = fs
    .readdirSync(out, { recursive: true, encoding: "utf-8" })
    .find((name) => name.endsWith("en/folders.html"));
  await page.goto(`${SITE}/${home}`);
  await page.addScriptTag({
    path: path.join(path.dirname(cli), "../templates/assets/pr-preview.js"),
  });

  const sidebar = page.getByRole("navigation", {
    name: "Documentation navigation",
  });
  await expect(sidebar.locator('a[href="./folders.html"]')).toContainText("3");
  await expect(sidebar.locator('a[href="./sharing.html"]')).toContainText(
    "NEW",
  );
});
