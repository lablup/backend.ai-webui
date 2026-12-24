/** Callouts, diagrams, shared images and section search (ADR 0071). */
import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import { convertCallouts, imageFolder } from "./site-syntax.js";
import { generateWebsite } from "./website-generator.js";

const roots: string[] = [];

async function build(
  settings: string,
  files: Record<string, string>,
  strict = true,
): Promise<string> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-options-"));
  roots.push(root);
  const write = (rel: string, content: string) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  write("package.json", '{"name":"fixture","version":"1.2.3"}');
  write(
    "docs-toolkit.config.yaml",
    `title: Fixture\ncompany: Fixture Inc.\nversionSource: ./package.json\n${settings}`,
  );
  const pages = Object.keys(files).filter((f) => f.endsWith(".md"));
  write(
    "src/book.config.yaml",
    `title: Fixture\nlanguages: [en]\nnavigation:\n  en:\n    - section: Guide\n      items:\n${pages.map((p) => `        - path: ${p}\n`).join("")}`,
  );
  for (const [rel, content] of Object.entries(files)) {
    write(rel.endsWith(".md") ? `src/en/${rel}` : `src/${rel}`, content);
  }
  await generateWebsite(resolveConfig(loadToolkitConfig(root)), {
    lang: "all",
    strict,
  });
  return path.join(root, "dist", "web");
}

before(() => {
  for (const method of ["log", "warn", "error"] as const) {
    mock.method(console, method, () => {});
  }
});
after(() => {
  mock.restoreAll();
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg"><title id="title">T</title><desc>Routers &amp; hub.</desc></svg>';
const PAGE = `# Fleet

!!! info "Routers & \`heads\`"

    First.

    \`\`\`bash
    !!! note "in code"
    \`\`\`

1. Step

    !!! warning
        Inside the list.

2. Next

<!-- diagram: diagrams/hub.svg alt="Hub \"layout\"" -->
old text
<!-- /diagram -->

![Pools](../shared/images/pools.png)
`;

describe("callouts, diagrams and shared images", () => {
  const files = {
    "guide/fleet.md": PAGE,
    "shared/images/diagrams/hub.svg": SVG,
    "shared/images/pools.png": "png",
  };
  let html = "";
  let web = "";
  before(async () => {
    web = await build(
      "website:\n  pageUrls: folder\n  sharedImageDirs: [shared/images]\nmarkdown:\n  callouts: true\n  diagrams: shared/images\n",
      files,
    );
    html = fs.readFileSync(
      path.join(web, "en/guide/fleet/index.html"),
      "utf-8",
    );
  });

  it("shows a callout with its title, body and code", () => {
    assert.match(html, /admonition-info">[\s\S]*?Routers &amp; `heads`<\/div>/);
    assert.ok(html.includes("<p>First.</p>"));
    const code = /<pre[\s\S]*?<\/pre>/.exec(html)?.[0] ?? "";
    assert.match(code.replace(/<[^>]*>/g, ""), /!!! note/);
    assert.equal(html.match(/class="admonition /g)?.length, 2);
  });

  it("keeps a callout inside its list item", () => {
    const list = /<ol>[\s\S]*<\/ol>/.exec(html)?.[0] ?? "";
    assert.equal(list.match(/<li>/g)?.length, 2);
    assert.match(list, /admonition-warning">[\s\S]*Inside the list\./);
  });

  it("shows a diagram as an image with a caption and a description", () => {
    const figure = /<figure class="diagram"[\s\S]*?<\/figure>/.exec(html)?.[0];
    assert.match(
      figure ?? "",
      /src="\.\.\/\.\.\/shared\/images\/diagrams\/hub\.svg"/,
    );
    assert.match(figure ?? "", /<figcaption[^>]*>Hub /);
    assert.match(
      figure ?? "",
      /aria-describedby="diagram-description-1"[\s\S]*id="diagram-description-1" hidden>Routers &amp; hub\.</,
    );
    assert.ok(!html.includes("old text"));
  });

  it("copies the shared folder with its subfolders", () => {
    assert.ok(html.includes('src="../../shared/images/pools.png"'));
    for (const file of ["pools.png", "diagrams/hub.svg"]) {
      assert.ok(fs.existsSync(path.join(web, "en/shared/images", file)), file);
    }
  });

  it("names the diagram as an image in the published Markdown", () => {
    const md = fs.readFileSync(path.join(web, "en/guide/fleet.md"), "utf-8");
    assert.match(md, /!\[Hub .*\]\(\.\.\/shared\/images\/diagrams\/hub\.svg\)/);
    assert.ok(md.includes('!!! info "Routers'));
  });

  it("sends the site root to the language folder", () => {
    const root = fs.readFileSync(path.join(web, "index.html"), "utf-8");
    assert.match(root, /VERSION_PREFIX\+dir\+"\/"/);
    assert.match(root, /href="\.\/en\/"/);
  });

  it("leaves the syntax as text without the settings", async () => {
    const plain = await build("", files, false);
    const text = fs.readFileSync(path.join(plain, "en/fleet.html"), "utf-8");
    assert.ok(text.includes("!!! info"));
    assert.ok(!text.includes('<figure class="diagram"'));
    assert.ok(!fs.existsSync(path.join(plain, "en/shared")));
  });
});

describe("convertCallouts", () => {
  it("shows an unknown type as a note under its own name", () => {
    assert.match(
      convertCallouts("!!! example\n    Text."),
      /admonition-note">\n.*<\/span>example<\/div>/,
    );
  });

  it("shows a written title without upper-casing it", () => {
    const heading = 'class="admonition-heading" style="text-transform:none"';
    assert.ok(convertCallouts('!!! info "iPhone"\n    x').includes(heading));
    assert.ok(!convertCallouts("!!! info\n    x").includes("style="));
  });

  it("reads a callout inside a callout", () => {
    const html = convertCallouts(
      '!!! tip "A"\n    x\n\n    !!! danger "B"\n        y\n\nafter',
    );
    assert.match(html, /admonition-tip[\s\S]*admonition-danger[\s\S]*\ny\n/);
    assert.match(html, /\nafter$/);
  });

  it("leaves other text alone", () => {
    for (const text of [
      "```\n!!! note\n    x\n```",
      "para\n\n    !!! note\n        x",
      '!!! note "open',
      "!!! wow, really",
      "!!!note",
    ]) {
      assert.equal(convertCallouts(text), text);
    }
  });
});

it("accepts only folders below the documents folder", () => {
  assert.equal(imageFolder("x", "./shared/images/"), "shared/images");
  for (const value of ["../a", "/a", "a/../b", "", 3, "."]) {
    assert.throws(() => imageFolder("x", value), /x must be a folder/);
  }
});

// ── Section search ────────────────────────────────────────────

interface Result {
  title: string;
  href: string;
  path?: string;
}

/** Run the bundled search.js against an index with just enough of a DOM. */
async function search(web: string, query: string): Promise<Result[]> {
  class Node {
    children: Node[] = [];
    listeners: Record<string, () => void> = {};
    className = "";
    href = "";
    text = "";
    value = "";
    set textContent(value: string) {
      this.text = value;
    }
    get textContent(): string {
      return this.text + this.children.map((c) => c.textContent).join("");
    }
    get firstChild(): Node | undefined {
      return this.children[0];
    }
    appendChild(child: Node): void {
      this.children.push(child);
    }
    removeChild(): void {
      this.children.shift();
    }
    addEventListener(name: string, listener: () => void): void {
      this.listeners[name] = listener;
    }
    getAttribute(): null {
      return null;
    }
  }
  const input = new Node();
  const results = new Node();
  const requests: string[] = [];
  const text = (value: string) => Object.assign(new Node(), { text: value });
  const attributes: Record<string, string> = {
    "data-lang-root": "../../",
    "data-search-unit": "section",
  };
  const script = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../templates/assets/search.js",
  );
  vm.runInNewContext(fs.readFileSync(script, "utf-8"), {
    console,
    clearTimeout: () => {},
    setTimeout: (run: () => void) => run(),
    fetch: async (url: string) => {
      requests.push(url);
      const file = path.join(web, "en/search-index.json");
      return { json: async () => JSON.parse(fs.readFileSync(file, "utf-8")) };
    },
    document: {
      body: { getAttribute: (name: string) => attributes[name] ?? null },
      getElementById: (id: string) => (id === "search-input" ? input : results),
      createElement: () => new Node(),
      createTextNode: text,
      addEventListener: () => {},
      querySelector: () => ({}),
    },
  });
  assert.deepEqual(requests, [], "the index must not load with the page");
  input.value = query;
  input.listeners.input();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(requests, ["../../search-index.json"]);
  return results.children
    .filter((c) => c.href)
    .map((c) => ({
      title: c.children[0].textContent,
      href: c.href,
      path: c.children.find((x) => x.className.includes("path"))?.textContent,
    }));
}

describe("search by section", () => {
  let web = "";
  before(async () => {
    web = await build(
      "website:\n  pageUrls: folder\n  searchUnit: section\nmarkdown:\n  headingIds: source\n",
      {
        "guide/fleet.md": `# Fleet\n\nIntro.\n\n${"Filler text. ".repeat(200)}\n\n## Pools {#pools}\n\nThe zebra setting, \`a < b\` & <b>more</b>.\n\n### 라우팅 헤드\n\n요청을 처리합니다.\n`,
        "guide/other.md": "# Other\n\nA zebrafish and pools.\n",
      },
    );
  });

  it("finds a word late in a long page and opens its heading", async () => {
    const [first] = await search(web, "zebra setting");
    assert.deepEqual(first, {
      title: "Pools",
      href: "../../guide/fleet/#pools",
      path: "Guide › Fleet",
    });
  });

  it("finds Korean and puts sections with every word first", async () => {
    const [first] = await search(web, "헤드 요청");
    assert.equal(first.title, "라우팅 헤드");
    assert.equal(
      decodeURIComponent(first.href),
      "../../guide/fleet/#라우팅-헤드",
    );
    assert.equal((await search(web, "pools zebra"))[0].title, "Pools");
  });

  it("starts words at their first letter and finds nothing for others", async () => {
    assert.deepEqual(await search(web, "ebrafish"), []);
    assert.equal((await search(web, "zebraf"))[0].title, "Other");
  });

  it("finds a word with a particle, and nothing for a word that is not there", async () => {
    assert.equal((await search(web, "헤드를"))[0].title, "라우팅 헤드");
    assert.deepEqual(await search(web, "요청없는말xyz"), []);
  });

  it("keeps the text of code and entities readable", () => {
    const index = JSON.parse(
      fs.readFileSync(path.join(web, "en/search-index.json"), "utf-8"),
    );
    const pools = index.sections.find((s: string[]) => s[1] === "pools");
    assert.equal(pools[3], "The zebra setting, a < b & more.");
  });

  it("rejects an unknown unit", async () => {
    await assert.rejects(
      build("website:\n  searchUnit: word\n", { "a.md": "# A\n" }),
      /website\.searchUnit must be/,
    );
  });
});
