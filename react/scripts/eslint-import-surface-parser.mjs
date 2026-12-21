// Parser for `import-x/parsers-next` (ADR 0058). `import-x/no-unused-modules`
// parses every importer file to build its map; this returns only the module
// surface import-x reads, cached on disk by content hash, so a run parses
// again only the files that changed. Off in CI.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { parser } = require('typescript-eslint');

// This file's own content too: a change to `prune` must not read old trees.
const VERSION = [
  createHash('sha1')
    .update(fs.readFileSync(import.meta.filename))
    .digest('base64url'),
  require('typescript-eslint/package.json').version,
  require('eslint-plugin-import-x/package.json').version,
].join(':');
const CACHE_FILE =
  process.env.IMPORT_SURFACE_CACHE_FILE ??
  path.join(
    import.meta.dirname,
    '../node_modules/.cache/import-x-surface/cache.json',
  );
const DISABLED =
  Boolean(process.env.CI) && !process.env.IMPORT_SURFACE_CACHE_FILE;
const DAY_MS = 24 * 3600 * 1000;
// Not "unused this run": a run with another `src` would empty the cache.
const TTL_MS = 14 * DAY_MS;

let entries = {};
if (!DISABLED) {
  try {
    const stored = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (stored.version === VERSION) entries = stored.entries;
  } catch {
    // no cache yet
  }
}
let dirty = false;
const now = Date.now();

process.on('exit', () => {
  if (!dirty) return;
  for (const [key, entry] of Object.entries(entries)) {
    if (now - entry.t > TTL_MS) delete entries[key];
  }
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    const tmp = `${CACHE_FILE}.${process.pid}.${Math.random().toString(36).slice(2)}`;
    fs.writeFileSync(tmp, JSON.stringify({ version: VERSION, entries }));
    fs.renameSync(tmp, CACHE_FILE);
  } catch {
    // a lost write only costs a parse next run
  }
});

// The fields import-x's `core/ast-module.js` reads below `Program.body`.
// scripts/eslint-import-surface-parser.test.ts fails when it reads another.
const KEEP = new Set([
  'type',
  'name',
  'value',
  'importKind',
  'exportKind',
  'kind',
  'declare',
  'source',
  'specifiers',
  'imported',
  'local',
  'exported',
  'declaration',
  'declarations',
  'id',
  'properties',
  'elements',
  'argument',
  'left',
  'arguments',
]);

function prune(node) {
  if (node == null || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map(prune);
  // dynamicImports() adds each one back, once, at the top level.
  if (node.type === 'ImportExpression')
    return { type: 'PrunedImportExpression' };
  const out = {};
  for (const key in node) {
    if (!KEEP.has(key)) continue;
    const value = node[key];
    // A regex or bigint literal's value does not survive JSON.
    if (
      key === 'value' &&
      (typeof value === 'bigint' ||
        (value !== null && typeof value === 'object' && !('type' in value)))
    )
      continue;
    out[key] = prune(value);
  }
  if (node.type === 'Literal') out.loc = node.loc;
  // import-x reads `callee.type` of every call it visits, and visits the callee.
  if (node.type === 'CallExpression')
    out.callee = {
      type: node.callee.type === 'Import' ? 'Import' : 'PrunedCallee',
    };
  return out;
}

function dynamicImports(ast, visitorKeys) {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object' || !('type' in node)) return;
    if (node.type === 'ImportExpression') {
      const source = node.source;
      found.push({
        type: 'ExpressionStatement',
        expression: {
          type: 'ImportExpression',
          source:
            source.type === 'Literal'
              ? { type: 'Literal', value: source.value, loc: source.loc }
              : { type: source.type },
        },
      });
    }
    for (const field of visitorKeys[node.type] ?? [])
      for (const child of [node[field]].flat()) walk(child);
  };
  walk(ast);
  return found;
}

let visitorKeys;

export const meta = { name: 'import-x-surface', version: VERSION };

export function parseForESLint(code, options) {
  // Doc comments (a `@deprecated` marker) and `export =` need the full tree.
  if (DISABLED || options.comment || /\bexport\s*=(?!=)/.test(code)) {
    return parser.parseForESLint(code, options);
  }
  const key = createHash('sha1')
    .update(
      `${options.filePath}\0${options.ecmaVersion}\0${options.sourceType}\0`,
    )
    .update(code)
    .digest('base64url');
  let entry = entries[key];
  if (entry) {
    if (now - entry.t > DAY_MS) {
      entry.t = now;
      dirty = true;
    }
  } else {
    const full = parser.parseForESLint(code, options);
    visitorKeys ??= full.visitorKeys;
    const body = full.ast.body.map(prune);
    body.push(...dynamicImports(full.ast, full.visitorKeys));
    // Through JSON, so a fresh entry is what the next run reads from disk.
    entry = entries[key] = JSON.parse(
      JSON.stringify({
        t: now,
        ast: { type: 'Program', sourceType: full.ast.sourceType, body },
      }),
    );
    dirty = true;
  }
  visitorKeys ??= parser.parseForESLint('', { filePath: 'x.ts' }).visitorKeys;
  return { ast: entry.ast, visitorKeys };
}
