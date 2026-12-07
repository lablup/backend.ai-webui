#!/usr/bin/env node
/**
 * Rebuilds react/src/helper/vllmServeDocAnchors.json from the vLLM `serve` CLI
 * reference. A flag's heading id is `-<name>` unless the heading also lists an
 * alias or a `--no-` form; only those exceptions are stored.
 *
 * Usage: node react/scripts/build-vllm-doc-anchors.mjs
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS_URL = 'https://docs.vllm.ai/en/latest/cli/serve/';
const OUT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../src/helper/vllmServeDocAnchors.json',
);

// Flags are read out of a heading's text nodes by pattern; nothing from the
// page is sanitized or decoded, and anything else in it is ignored.
const FLAG_RE = /--[A-Za-z][\w.-]*/g;
const ANCHOR_RE = /^-[\w.-]+$/;
const flagsIn = (headingHtml) =>
  headingHtml.split(/<[^>]*>/).flatMap((text) => text.match(FLAG_RE) ?? []);

const res = await fetch(DOCS_URL, { headers: { 'User-Agent': 'curl/8.4.0' } });
if (!res.ok) throw new Error(`${DOCS_URL} answered ${res.status}`);
const html = await res.text();

const anchors = new Map();
for (const [, id, body] of html.matchAll(
  /<h\d[^>]*id="(-[^"]*)"[^>]*>([\s\S]*?)<\/h\d>/g,
)) {
  if (!ANCHOR_RE.test(id)) continue;
  for (const flag of flagsIn(body)) {
    if (!anchors.has(flag)) anchors.set(flag, id);
  }
}
if (anchors.size === 0) throw new Error('no flag headings found; page changed');

const exceptions = Object.fromEntries(
  [...anchors]
    .filter(([flag, id]) => id !== flag.slice(1))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
);
writeFileSync(OUT, `${JSON.stringify(exceptions, null, 2)}\n`);
console.log(
  `${anchors.size} flags, ${Object.keys(exceptions).length} exceptions -> ${OUT}`,
);
