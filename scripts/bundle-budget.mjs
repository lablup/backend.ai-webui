#!/usr/bin/env node
// Login-page budget for the production build (ADR 0048).
//
//   node scripts/bundle-budget.mjs [--build react/build] [--json]
//
// Reads `index.html`, takes the module script it loads plus every chunk that
// script statically imports (transitively) or the page modulepreloads — the
// JavaScript the login page fetches before it paints — and fails (exit 1) when
// those chunks exceed any budget below, when any chunk exceeds the
// service-worker precache limit, which would break the release build, or when a
// modulepreload link comes before the script that retries failed ones. The
// authenticated shell (MainLayout and the route tree, loaded when a sign-in
// starts) is reported beside it, not budgeted.
import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs";
import { join, posix, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

// Measured 2026-12-02 on Vite 8.3.4 (#11566): 24 chunks, 2.18 MB raw,
// 0.68 MB gzip, 0.56 MB brotli, once the login page stopped loading the
// authenticated shell and its initial chunks were grouped (main before it:
// 158 chunks, 2.88 MB raw, 0.94 MB gzip). Each budget keeps the ~30% headroom
// of the earlier ones (2.8 MB over 2.18 MB in 133 chunks on 2026-10-29,
// raised to 3.0 MB on 2026-12-01 for Astryx 0.7.17, #11472). Raise one only
// with a chunk report showing why (`VITE_CHUNK_REPORT=<file> vite build`,
// react/vite-plugins/chunk-report.ts).
export const BUDGET_BYTES = 2.8 * 1024 * 1024;
// HTTP deployments get gzip, not brotli, so the compressed budget is gzip.
export const GZIP_BUDGET_BYTES = 0.88 * 1024 * 1024;
// Over HTTP/1.1 (six connections per origin) the request count is the delay.
export const CHUNK_BUDGET = 32;
// `maximumFileSizeToCacheInBytes` in react/vite.config.ts.
export const PRECACHE_LIMIT_BYTES = 5 * 1024 * 1024;

// Chunks named after the shell's and the route tree's modules (lazyMainLayout.ts).
const SHELL_ROOTS =
  /^assets\/(?:MainLayout|ProjectScopeLayout|AdminScopeLayout|RouteAccessGuard|MenuRedirects|legacyRedirects)-[\w-]+\.js$/;

const STATIC_IMPORT =
  /(?:^|[;}\s])(?:import|export)\s*(?:[\w$*{}\s,]+?\s*from\s*)?["'](\.{1,2}\/[^"']+\.js)["']/g;

function staticClosure(dir, roots, exclude = new Set()) {
  const seen = new Set();
  const queue = [...roots];
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file) || exclude.has(file)) continue;
    if (!existsSync(join(dir, file))) throw new Error(`missing chunk ${file}`);
    seen.add(file);
    const code = readFileSync(join(dir, file), "utf8");
    for (const [, spec] of code.matchAll(STATIC_IMPORT)) {
      queue.push(posix.normalize(posix.join(posix.dirname(file), spec)));
    }
  }
  return [...seen];
}

function eagerChunks(dir, html) {
  const entry = html.match(
    /<script[^>]+type="module"[^>]+src="\/?(assets\/[^"]+\.js)"/,
  )?.[1];
  if (!entry) throw new Error(`no module script in ${join(dir, "index.html")}`);
  const preloads = [
    ...html.matchAll(
      /<link[^>]+rel="modulepreload"[^>]+href="\/?([^"]+\.js)"/g,
    ),
  ].map((m) => m[1]);
  return { entry, files: staticClosure(dir, [entry, ...preloads]) };
}

// A link that fails before the script listens stays broken in Safari (#12455).
function linksBeforeRetryScript(html) {
  const tags = html.replace(/<!--[\s\S]*?-->/g, "");
  const link = tags.search(/<link[^>]+rel="modulepreload"/);
  const script = tags.search(
    /<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?=== 'modulepreload'/,
  );
  return link !== -1 && (script === -1 || link < script);
}

// Gzip at level 6, zlib's default and the usual on-the-fly level (the nginx
// config in #11569 sets it), so the budget reflects what a deployment that
// compresses on the fly transfers; level 9 would understate it. Brotli at
// quality 11 is reported as the precompressed best case, not budgeted.
function sizes(dir, files) {
  return files.map((file) => {
    const code = readFileSync(join(dir, file));
    return {
      file,
      bytes: code.length,
      gzipBytes: gzipSync(code, { level: 6 }).length,
      brotliBytes: brotliCompressSync(code, {
        params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
      }).length,
    };
  });
}

const total = (chunks) => ({
  chunkCount: chunks.length,
  bytes: chunks.reduce((s, c) => s + c.bytes, 0),
  gzipBytes: chunks.reduce((s, c) => s + c.gzipBytes, 0),
  brotliBytes: chunks.reduce((s, c) => s + c.brotliBytes, 0),
});

export function measure(dir) {
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const { entry, files } = eagerChunks(dir, html);
  const eager = sizes(dir, files);
  const assets = join(dir, "assets");
  const chunks = readdirSync(assets)
    .filter((f) => f.endsWith(".js"))
    .map((f) => ({
      file: `assets/${f}`,
      bytes: statSync(join(assets, f)).size,
    }))
    .sort((a, b) => b.bytes - a.bytes);
  const shellRoots = chunks
    .map((c) => c.file)
    .filter((f) => SHELL_ROOTS.test(f));
  const shell = sizes(dir, staticClosure(dir, shellRoots, new Set(files)));
  const login = total(eager);
  return {
    entry,
    entryBytes: eager.find((c) => c.file === entry).bytes,
    eagerBytes: login.bytes,
    eagerGzipBytes: login.gzipBytes,
    eagerBrotliBytes: login.brotliBytes,
    eagerChunkCount: login.chunkCount,
    budget: BUDGET_BYTES,
    gzipBudget: GZIP_BUDGET_BYTES,
    chunkBudget: CHUNK_BUDGET,
    // Beyond the login set; the two together are what a signed-in first paint needs.
    shell: { roots: shellRoots, ...total(shell) },
    totalJsBytes: chunks.reduce((s, c) => s + c.bytes, 0),
    chunkCount: chunks.length,
    overPrecacheLimit: chunks.filter((c) => c.bytes > PRECACHE_LIMIT_BYTES),
    linksBeforeRetryScript: linksBeforeRetryScript(html),
    largestEager: eager.sort((a, b) => b.bytes - a.bytes).slice(0, 10),
  };
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
) {
  const args = process.argv.slice(2);
  const flag = (name, fallback) => {
    const i = args.indexOf(name);
    return i === -1 ? fallback : args[i + 1];
  };
  const buildDir = resolve(flag("--build", "react/build"));
  const json = args.includes("--json");
  const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;
  const result = measure(buildDir);
  const failures = [
    result.eagerBytes > result.budget &&
      `raw ${mb(result.eagerBytes)} > budget ${mb(result.budget)}`,
    result.eagerGzipBytes > result.gzipBudget &&
      `gzip ${mb(result.eagerGzipBytes)} > budget ${mb(result.gzipBudget)}`,
    result.eagerChunkCount > result.chunkBudget &&
      `${result.eagerChunkCount} chunks > budget ${result.chunkBudget}`,
    result.linksBeforeRetryScript &&
      "index.html has a modulepreload link before the script that retries failed ones",
    ...result.overPrecacheLimit.map(
      (c) =>
        `OVER the ${mb(PRECACHE_LIMIT_BYTES)} precache limit: ${c.file} ${mb(c.bytes)}`,
    ),
  ].filter(Boolean);
  const over = failures.length > 0;
  if (json) {
    console.log(JSON.stringify({ ...result, over, failures }, null, 2));
  } else {
    console.log(
      `login page JS: ${result.eagerChunkCount} chunks (budget ${result.chunkBudget}), ` +
        `${mb(result.eagerBytes)} raw (budget ${mb(result.budget)}), ` +
        `${mb(result.eagerGzipBytes)} gzip (budget ${mb(result.gzipBudget)}), ` +
        `${mb(result.eagerBrotliBytes)} brotli — ${over ? "OVER" : "ok"}`,
    );
    for (const f of failures) console.log(`  ${f}`);
    console.log(`entry ${result.entry}: ${mb(result.entryBytes)}`);
    console.log(
      `authenticated shell beyond the login set (not budgeted): ${result.shell.chunkCount} chunks, ` +
        `${mb(result.shell.bytes)} raw, ${mb(result.shell.gzipBytes)} gzip, ${mb(result.shell.brotliBytes)} brotli`,
    );
    console.log(
      `total JS ${mb(result.totalJsBytes)} in ${result.chunkCount} chunks; largest login-page chunks:`,
    );
    for (const c of result.largestEager)
      console.log(`  ${mb(c.bytes).padStart(9)}  ${c.file}`);
  }
  process.exit(over ? 1 : 0);
}
