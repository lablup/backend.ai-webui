/**
 * Unit tests for the PDF bookmark titles (pdf-outline.ts).
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDict, PDFDocument, PDFHexString, PDFName } from "pdf-lib";

import { restoreOutlineTitles } from "./pdf-outline.js";

interface Node {
  title: string;
  children?: Node[];
}

const name = (key: string) => PDFName.of(key);

async function pdfWithOutline(nodes: Node[]): Promise<PDFDocument> {
  const doc = await PDFDocument.create();
  const add = (parent: PDFDict, children: Node[]) => {
    let previous: PDFDict | undefined;
    for (const { title, children: nested = [] } of children) {
      const item = doc.context.obj({});
      const ref = doc.context.register(item);
      item.set(name("Title"), PDFHexString.fromText(title));
      (previous ?? parent).set(name(previous ? "Next" : "First"), ref);
      add(item, nested);
      previous = item;
    }
  };
  const root = doc.context.obj({});
  doc.catalog.set(name("Outlines"), doc.context.register(root));
  add(root, nodes);
  return doc;
}

function titles(doc: PDFDocument): Node[] {
  const read = (parent: PDFDict): Node[] => {
    const nodes: Node[] = [];
    let item = parent.lookupMaybe(name("First"), PDFDict);
    while (item) {
      const children = read(item);
      nodes.push({
        title: item.lookup(name("Title"), PDFHexString).decodeText(),
        ...(children.length > 0 && { children }),
      });
      item = item.lookupMaybe(name("Next"), PDFDict);
    }
    return nodes;
  };
  return read(doc.catalog.lookup(name("Outlines"), PDFDict));
}

const heading = (text: string, label = text) => ({ text, label });

test("restoreOutlineTitles — numbers chapters and puts lost spaces back", async () => {
  const doc = await pdfWithOutline([
    { title: "Contents" },
    {
      title: "Quickstart",
      children: [{ title: "1.1 Severalwords that wrap" }],
    },
    { title: "세션", children: [{ title: "2.1セッションの一覧" }] },
  ]);

  restoreOutlineTitles(doc, [
    heading("Contents"),
    heading("Quick start", "1. Quick start"),
    heading("1.1 Several words that wrap"),
    heading("세션", "2. 세션"),
    heading("2.1 セッションの一覧"),
  ]);

  assert.deepEqual(titles(doc), [
    { title: "Contents" },
    {
      title: "1. Quick start",
      children: [{ title: "1.1 Several words that wrap" }],
    },
    { title: "2. 세션", children: [{ title: "2.1 セッションの一覧" }] },
  ]);
});

test("restoreOutlineTitles — a repeated heading gets its own label", async () => {
  const doc = await pdfWithOutline([{ title: "Setup" }, { title: "Setup" }]);

  restoreOutlineTitles(doc, [
    heading("Setup", "1. Setup"),
    heading("Not in the bookmarks"),
    heading("Setup", "2. Setup"),
  ]);

  assert.deepEqual(titles(doc), [{ title: "1. Setup" }, { title: "2. Setup" }]);
});

test("restoreOutlineTitles — keeps a bookmark that matches no heading", async () => {
  const doc = await pdfWithOutline([{ title: "Unknown" }, { title: "Known" }]);

  restoreOutlineTitles(doc, [heading("Known", "1. Known")]);

  assert.deepEqual(titles(doc), [{ title: "Unknown" }, { title: "1. Known" }]);
});

test("restoreOutlineTitles — leaves a PDF without bookmarks alone", async () => {
  const doc = await PDFDocument.create();
  assert.doesNotThrow(() => restoreOutlineTitles(doc, [heading("Setup")]));
});
