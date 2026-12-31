import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { readReleasePdfs, renderPdfMenu } from "./release-pdfs.js";

const MIB = 1024 ** 2;
const RELEASE = {
  baseUrl: "https://example.com/download/{tag}/",
  tag: "v26.10.5",
  filenameTemplate: "Guide_{version}_{lang}.pdf",
  title: "Guide",
  lang: "ko",
};
const FULL = "https://example.com/download/v26.10.5/Guide_v26.10.5_ko.pdf";
const SMALL = "https://example.com/download/v26.10.5/Guide_v26.10.5_ko.min.pdf";

/** Answers per address; an address without one is a 404. */
const server = (answers: Record<string, () => Response>) =>
  mock.fn(async (url: string | URL | Request) =>
    (answers[String(url)] ?? (() => new Response(null, { status: 404 })))(),
  );
const file = (bytes: number) => () =>
  new Response(null, { headers: { "content-length": String(bytes) } });
const read = (fetch: ReturnType<typeof server>, release = {}) =>
  readReleasePdfs({ ...RELEASE, ...release }, { fetch, retryMs: 0 });

describe("PDFs of a release", () => {
  it("reads the size of both files without downloading them", async () => {
    const fetch = server({
      [FULL]: file(36.8 * MIB),
      [SMALL]: file(9.2 * MIB),
    });
    assert.deepEqual(await read(fetch), {
      full: { href: FULL, bytes: 36.8 * MIB },
      small: { href: SMALL, bytes: 9.2 * MIB },
    });
    for (const { arguments: args } of fetch.mock.calls as unknown as Array<{
      arguments: [string, RequestInit];
    }>) {
      assert.equal(args[1].method, "HEAD");
    }
  });

  it("asks for nothing without a release tag or an address", async () => {
    const fetch = server({});
    assert.deepEqual(await read(fetch, { tag: undefined }), {});
    assert.deepEqual(await read(fetch, { baseUrl: undefined }), {});
    assert.equal(fetch.mock.callCount(), 0);
  });

  it("leaves out a file that is not there, without a second request", async () => {
    const fetch = server({ [FULL]: file(MIB) });
    const pdfs = await read(fetch);
    assert.equal(pdfs.small, undefined);
    assert.equal(fetch.mock.callCount(), 2);
  });

  it("leaves out a file it cannot read, with a warning", async (t) => {
    const warn = t.mock.method(console, "warn", () => {});
    const fetch = server({
      [FULL]: () => {
        throw new Error("offline");
      },
      [SMALL]: () => new Response(null, { status: 503 }),
    });
    assert.deepEqual(await read(fetch), { full: undefined, small: undefined });
    assert.equal(fetch.mock.callCount(), 4);
    const warnings = warn.mock.calls.map((call) => String(call.arguments[0]));
    assert.equal(warnings.length, 2);
    assert.ok(warnings.some((line) => line.includes("offline")));
    assert.ok(warnings.some((line) => line.includes("HTTP 503")));
  });
});

describe("PDF menu", () => {
  const full = { href: FULL, bytes: 36.8 * MIB };
  const small = { href: SMALL, bytes: 9.2 * MIB };

  it("links each file with its size", () => {
    const html = renderPdfMenu({ full, small }, "ko");
    assert.match(html, /aria-haspopup="menu" aria-expanded="false"/);
    assert.equal(html.match(/role="menuitem"/g)?.length, 2);
    assert.match(html, new RegExp(`href="${FULL}">[^<]*37`));
    assert.match(html, new RegExp(`href="${SMALL}">[^<]*9`));
  });

  it("says below the small file what is different about it", () => {
    const html = renderPdfMenu({ full, small }, "ko");
    assert.equal(html.match(/class="pdf-menu__note"/g)?.length, 1);
    assert.match(
      html,
      new RegExp(`href="${SMALL}">[^<]*<span class="pdf-menu__note">`),
    );
  });

  it("stays a menu with one file, and is not there without any", () => {
    const one = renderPdfMenu({ full }, "en");
    assert.equal(one.match(/role="menuitem"/g)?.length, 1);
    assert.match(one, /role="menu"/);
    assert.equal(renderPdfMenu({}, "en"), "");
    assert.equal(renderPdfMenu(undefined, "en"), "");
  });

  it("falls back to English for a language without labels", () => {
    assert.equal(renderPdfMenu({ full }, "de"), renderPdfMenu({ full }, "en"));
  });
});
