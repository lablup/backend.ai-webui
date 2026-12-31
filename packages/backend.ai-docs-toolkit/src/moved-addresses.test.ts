/** Forwards from old addresses, checked on the files a build writes. */
import { after, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { checkAddresses } from "./check-addresses.js";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import { generateWebsite } from "./website-generator.js";

const OLD: Record<string, string> = {
  "en/start.md": "# Start\n\n## First\n",
  "ko/start.md": "# 시작\n\n## 처음\n",
  "en/admin.md":
    '# Admin\n\n<a id="users"></a>\n\n## Manage users\n\n### Add a user\n\n<a id="roles"></a>\n\n## Roles\n\n## Limits\n',
  "ko/admin.md":
    '# 관리\n\n<a id="users"></a>\n\n## 사용자 관리\n\n### 사용자 추가\n\n<a id="roles"></a>\n\n## 역할\n\n## 제한\n',
};
// `users` and "Add a user" move as they are, `roles` gets a new title,
// "Limits" gets a new title and a new `<a id>`.
const NEW: Record<string, string> = {
  "en/users.md":
    '# Users\n\n<a id="users"></a>\n\n## Manage users\n\n### Add a user\n',
  "ko/users.md":
    '# 사용자\n\n<a id="users"></a>\n\n## 사용자 관리\n\n### 사용자 추가\n',
  "en/policy.md":
    '# Policy\n\n<a id="roles"></a>\n\n## Permissions\n\n<a id="quotas"></a>\n\n## Quotas\n',
  "ko/policy.md":
    '# 정책\n\n<a id="roles"></a>\n\n## 권한\n\n<a id="quotas"></a>\n\n## 할당량\n',
};
const LINES = "admin.md: users.md\nadmin.md#limits: policy.md#quotas\n";

const roots: string[] = [];

function write(root: string, files: Record<string, string>) {
  for (const [rel, content] of Object.entries(files)) {
    const file = path.join(root, "src", rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
}

function navigation(...pages: string[]): string {
  const items = pages.map((p) => `    - path: ${p}\n`).join("");
  return `title: Fixture\nlanguages: [en, ko]\nnavigation:\n  en:\n${items}  ko:\n${items}`;
}

const configOf = (root: string) => resolveConfig(loadToolkitConfig(root));

/** A manual whose addresses were listed before the pages in `NEW` replaced admin.md. */
async function movedManual(lines = LINES): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-moved-"));
  roots.push(root);
  write(root, {
    ...OLD,
    "book.config.yaml": navigation("start.md", "admin.md"),
  });
  fs.writeFileSync(
    path.join(root, "docs-toolkit.config.yaml"),
    "title: Fixture\nproductName: Fixture\nog:\n  baseUrl: https://example.com\n",
  );
  await quiet(() => checkAddresses(configOf(root), { write: true }));
  for (const lang of ["en", "ko"]) {
    fs.rmSync(path.join(root, "src", lang, "admin.md"));
  }
  write(root, {
    ...NEW,
    "book.config.yaml": navigation("start.md", "users.md", "policy.md"),
    "moved.yaml": lines,
  });
  return root;
}

async function quiet<T>(run: () => Promise<T>): Promise<T> {
  const mocks = (["log", "warn", "error"] as const).map((m) =>
    mock.method(console, m, () => {}),
  );
  try {
    return await run();
  } finally {
    for (const m of mocks) m.mock.restore();
  }
}

async function build(root: string): Promise<string> {
  await quiet(() =>
    generateWebsite(configOf(root), { lang: "all", strict: false }),
  );
  return path.join(root, "dist/web");
}

const read = (...parts: string[]) =>
  fs.readFileSync(path.join(...parts), "utf-8");

/** Run the page's forward script the way a browser opening `hash` would. */
function open(html: string, hash = ""): string | undefined {
  const script = html
    .split("<script>")
    .map((part) => part.split("</script>")[0])
    .find((s) => s.includes("new Map("));
  assert.ok(script, "the page has no forward script");
  let target: string | undefined;
  vm.runInNewContext(script, {
    location: {
      hash: encodeURI(hash),
      replace: (url: string) => (target = decodeURIComponent(url)),
    },
    addEventListener: () => {},
    decodeURIComponent,
  });
  return target;
}

after(() => {
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

describe("a page that left the navigation", () => {
  it("forwards its address and every old heading, in each language", async () => {
    const site = await build(await movedManual());
    const en = read(site, "en/admin.html");
    assert.equal(open(en), "./users.html");
    assert.equal(open(en, "#users"), "./users.html#users");
    assert.equal(open(en, "#admin-manage-users"), "./users.html#users");
    assert.equal(open(en, "#admin-add-a-user"), "./users.html#users-add-a-user");
    assert.equal(open(en, "#admin-roles"), "./policy.html#roles");
    assert.equal(open(en, "#admin-limits"), "./policy.html#quotas");
    assert.equal(open(en, "#never-there"), "./users.html");
    const ko = read(site, "ko/admin.html");
    assert.equal(open(ko, "#admin-사용자-관리"), "./users.html#users");
    assert.equal(open(ko, "#admin-사용자-추가"), "./users.html#users-사용자-추가");
    assert.equal(open(ko, "#admin-제한"), "./policy.html#quotas");
  });

  it("works without scripts and for the Markdown copy", async () => {
    const site = await build(await movedManual());
    const html = read(site, "en/admin.html");
    assert.match(html, /<noscript><meta http-equiv="refresh" content="0; url=\.\/users.html" \/><\/noscript>/);
    assert.match(html, /<a href="\.\/users.html">Users<\/a>/);
    assert.match(html, /name="robots" content="noindex"/);
    assert.equal(read(site, "en/admin.md"), "[Users](users.md)\n");
  });

  it("is not in the menu, the search, the sitemap or llms.txt", async () => {
    const site = await build(await movedManual());
    for (const file of [
      "en/start.html",
      "en/search-index.json",
      "en/llms.txt",
      "sitemap.xml",
    ]) {
      assert.doesNotMatch(read(site, file), /\badmin\.(?:html|md)|"admin"/, file);
    }
    assert.match(read(site, "sitemap.xml"), /en\/users\.html/);
  });
});

describe("a section that left a page that stays", () => {
  it("is forwarded by a script on that page only", async () => {
    const root = await movedManual();
    write(root, {
      "en/start.md": "# Start\n",
      "ko/start.md": "# 시작\n",
      "en/policy.md": `${NEW["en/policy.md"]}\n## First\n`,
      "ko/policy.md": `${NEW["ko/policy.md"]}\n## 처음\n`,
    });
    const site = await build(root);
    const start = read(site, "ko/start.html");
    assert.equal(open(start, "#start-처음"), "./policy.html#policy-처음");
    assert.equal(open(start), undefined);
    assert.doesNotMatch(read(site, "ko/policy.html"), /new Map\(Object/);
  });
});

describe("check:addresses", () => {
  const check = async (root: string) =>
    quiet(() => checkAddresses(configOf(root)));

  it("accepts a manual whose old addresses all lead somewhere", async () => {
    assert.deepEqual(await check(await movedManual()), []);
  });

  it("names the line to add, once for all languages", async () => {
    assert.deepEqual(await check(await movedManual("")), [
      '[en ko] moved.yaml: the page is gone, add "admin.md: <new page>.md"',
      '[en ko] moved.yaml: the section was not found, add "admin.md#limits: <new page>.md"',
    ]);
  });

  it("does not take a section that was always there for the moved one", async () => {
    const root = await movedManual();
    write(root, {
      "en/start.md": "# Start\n",
      "en/users.md": `${NEW["en/users.md"]}\n## First\n`,
      "en/policy.md": `${NEW["en/policy.md"]}\n## First\n`,
    });
    assert.deepEqual(await check(root), [
      '[en] moved.yaml: the section is on several pages (users, policy), add "start.md#first: <new page>.md"',
    ]);
    write(root, {
      "en/start.md": "# Start\n\n## First\n",
      ...{ "en/users.md": NEW["en/users.md"], "en/policy.md": NEW["en/policy.md"] },
    });
    // "Add a user" is cut, and start.md, an old page, has no such section to offer.
    write(root, { "en/users.md": "# First\n\n<a id=\"users\"></a>\n\n## Manage users\n" });
    assert.deepEqual(await check(root), [
      '[en] moved.yaml: the section was not found, add "admin.md#add-a-user: <new page>.md"',
    ]);
  });

  it("asks which section moved when two pages lost one of the same title", async () => {
    const root = await movedManual();
    // Both old pages had "Limits"; one of the two is now on policy.md.
    const list = JSON.parse(read(root, "src/addresses.json"));
    list.start.push({ headings: { en: "limits", ko: "제한" } });
    write(root, {
      "addresses.json": JSON.stringify(list),
      "moved.yaml": "admin.md: users.md\n",
      "en/policy.md": `${NEW["en/policy.md"]}\n## Limits\n`,
      "ko/policy.md": `${NEW["ko/policy.md"]}\n## 제한\n`,
    });
    assert.deepEqual(await check(root), [
      '[en ko] moved.yaml: the section has the title of one from admin, now on policy, add "start.md#limits: <new page>.md"',
      '[en ko] moved.yaml: the section has the title of one from start, now on policy, add "admin.md#limits: <new page>.md"',
    ]);
    // So does a line that sends the rival to another section of that page.
    write(root, { "moved.yaml": LINES });
    assert.deepEqual(await check(root), []);
    // A line for the one that was cut settles both.
    write(root, { "moved.yaml": "admin.md: users.md\nstart.md#limits: start.md\n" });
    assert.deepEqual(await check(root), []);
    const site = await build(root);
    assert.equal(
      open(read(site, "en/admin.html"), "#admin-limits"),
      "./policy.html#policy-limits",
    );
  });

  it("lets a page be in some languages only", async () => {
    const root = await movedManual();
    const nav = (en: string, ko: string) =>
      `title: Fixture\nlanguages: [en, ko]\nnavigation:\n  en:\n${en}  ko:\n${ko}`;
    const item = (p: string) => `    - path: ${p}\n`;
    const all = ["start.md", "users.md", "policy.md"].map(item).join("");
    write(root, {
      "en/extra.md": "# Extra\n\n## More\n",
      "ko/extra.md": "# 추가\n\n## 더\n",
      "book.config.yaml": nav(all + item("extra.md"), all),
    });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    assert.deepEqual(await check(root), []);

    // Renamed in its language: the other one never had it and needs nothing.
    write(root, {
      "en/extra2.md": "# Extra\n\n## More\n",
      "book.config.yaml": nav(all + item("extra2.md"), all),
    });
    assert.deepEqual(await check(root), [
      '[en] moved.yaml: the page is gone, add "extra.md: <new page>.md"',
    ]);
    write(root, { "moved.yaml": `${LINES}extra.md: extra2.md\n` });
    assert.deepEqual(await check(root), []);
    write(root, { "moved.yaml": LINES });

    // A page that was in both leaves one: its line is needed there only.
    write(root, { "book.config.yaml": nav(all + item("extra.md"), all + item("extra.md")) });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    write(root, {
      "book.config.yaml": nav(all + item("extra.md"), all),
      "moved.yaml": `${LINES}extra.md: users.md\nextra.md#more: users.md\n`,
    });
    assert.deepEqual(await check(root), []);

    // A page with only a title in one language is an address there too.
    write(root, {
      "ko/title.md": "# 제목\n",
      "en/title.md": "# Title\n\n## Body\n",
      "book.config.yaml": nav(all + item("title.md"), all + item("title.md")),
      "moved.yaml": LINES + "extra.md: users.md\nextra.md#more: users.md\n",
    });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    write(root, { "book.config.yaml": nav(all + item("title.md"), all) });
    assert.deepEqual(await check(root), [
      '[ko] moved.yaml: the page is gone, add "title.md: <new page>.md"',
    ]);
  });

  it("lists an <a id> that a language gained later", async () => {
    const root = await movedManual();
    const extra = '\n<a id="late"></a>\n';
    write(root, { "ko/start.md": OLD["ko/start.md"] + extra });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    write(root, { "en/start.md": OLD["en/start.md"] + extra });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    write(root, { "en/start.md": OLD["en/start.md"] });
    assert.deepEqual(await check(root), [
      '[en] moved.yaml: the section was not found, add "start.md#late: <new page>.md"',
    ]);
  });

  it("gives a heading with |version| the id the site gives it", async () => {
    const root = await movedManual();
    const setVersion = (version: string) =>
      write(root, { "../package.json": JSON.stringify({ version }) });
    setVersion("1.2.0");
    write(root, { "en/start.md": `${OLD["en/start.md"]}\n## New in |version|\n` });
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    const { start } = JSON.parse(read(root, "src/addresses.json"));
    const listed = start.at(-1).headings.en;
    assert.equal(listed, "new-in-v120");
    assert.ok(
      read(await build(root), "en/start.html").includes(`id="start-${listed}"`),
    );

    // The next release changes the id on the site, so the old address is lost.
    setVersion("1.3.0");
    assert.deepEqual(await check(root), [
      '[en] moved.yaml: the section was not found, add "start.md#new-in-v120: <new page>.md"',
    ]);
  });

  it("reports lines that are wrong or not needed", async () => {
    const root = await movedManual(
      `${LINES}start.md: users.md\nadmin.md#typo: users.md\nadmin.md#roles: policy.md#nowhere\n`,
    );
    assert.deepEqual(await check(root), [
      "[en ko] moved.yaml: admin.md#roles: the new address is not in the manual",
      "[en ko] moved.yaml: admin.md#typo: addresses.json has no such address",
      "[en ko] moved.yaml: start.md: the page is still in the navigation",
    ]);
    // The build says the same, once.
    write(root, { "moved.yaml": `${LINES}start.md: users.md\n` });
    const printed: string[] = [];
    const mocks = (["log", "warn", "error"] as const).map((m) =>
      mock.method(console, m, (...args: unknown[]) => printed.push(args.join(" "))),
    );
    try {
      await generateWebsite(configOf(root), { lang: "all", strict: false });
    } finally {
      for (const m of mocks) m.mock.restore();
    }
    assert.equal(printed.join("\n").split("still in the navigation").length, 2);
    write(root, { "moved.yaml": "admin.md: [users.md]\n" });
    await assert.rejects(check(root), /must have one new address/);
    write(root, { "moved.yaml": "admin.html: users.md\n" });
    await assert.rejects(check(root), /expected "page\.md"/);
  });

  it("keeps old addresses when the list is written again", async () => {
    const root = await movedManual();
    const list = () => JSON.parse(read(root, "src/addresses.json"));
    const before = list();
    await quiet(() => checkAddresses(configOf(root), { write: true }));
    const after = list();
    assert.deepEqual(Object.keys(after), ["start", "admin", "users", "policy"]);
    assert.equal(after.admin.length, before.admin.length);
    assert.equal(after.admin[0].page, "users");
    assert.deepEqual(await check(root), []);

    // The section moves on; its first address still finds it.
    write(root, {
      "en/users.md": '# Users\n\n<a id="users"></a>\n\n## Manage users\n',
      "ko/users.md": '# 사용자\n\n<a id="users"></a>\n\n## 사용자 관리\n',
      "en/policy.md": `${NEW["en/policy.md"]}\n### Add a user\n`,
      "ko/policy.md": `${NEW["ko/policy.md"]}\n### 사용자 추가\n`,
    });
    assert.deepEqual(await check(root), []);
    const site = await build(root);
    assert.equal(
      open(read(site, "en/admin.html"), "#admin-add-a-user"),
      "./policy.html#policy-add-a-user",
    );
  });
});

describe("a manual without addresses.json", () => {
  it("has no forwards, and refuses moved.yaml alone", async () => {
    const root = await movedManual();
    fs.rmSync(path.join(root, "src/addresses.json"));
    await assert.rejects(build(root), /moved\.yaml needs addresses\.json/);
    fs.rmSync(path.join(root, "src/moved.yaml"));
    fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
    const site = await build(root);
    assert.ok(!fs.existsSync(path.join(site, "en/admin.html")));
    assert.doesNotMatch(read(site, "en/start.html"), /new Map\(Object/);
  });
});
