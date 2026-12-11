/**
 * Unit tests for the screenshot visual-change gate (`accept:images`).
 *
 * Run with: `pnpm test` (uses tsx --test). Every PNG is synthesized in a
 * temp directory with sharp, a devDependency of this package.
 */

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import {
  acceptImages,
  compareImages,
  encodeLosslessWebp,
  isLfsPointer,
  ImageGateError,
} from "./image-gate.js";

const W = 800;
const H = 600;

/** A deterministic screenshot-like RGBA buffer: gradient plus stripes. */
function basePixels(width = W, height = H): Buffer {
  const buf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      buf[o] = (x * 255) / width;
      buf[o + 1] = (y * 255) / height;
      buf[o + 2] = (x + y) % 64 < 32 ? 40 : 220;
      buf[o + 3] = 255;
    }
  }
  return buf;
}

function paintBlock(
  buf: Buffer,
  left: number,
  top: number,
  size: number,
  width = W,
): Buffer {
  const out = Buffer.from(buf);
  for (let y = top; y < top + size; y++) {
    for (let x = left; x < left + size; x++) {
      const o = (y * width + x) * 4;
      out[o] = 255 - out[o];
      out[o + 1] = 255 - out[o + 1];
      out[o + 2] = 255 - out[o + 2];
    }
  }
  return out;
}

async function png(
  pixels: Buffer,
  width = W,
  height = H,
  compressionLevel = 6,
): Promise<Buffer> {
  return sharp(pixels, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel })
    .toBuffer();
}

const tmpRoots: string[] = [];
after(() => {
  for (const root of tmpRoots)
    fs.rmSync(root, { recursive: true, force: true });
});

function tmpDirs(): { from: string; to: string } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "image-gate-"));
  tmpRoots.push(root);
  const from = path.join(root, "from");
  const to = path.join(root, "to");
  fs.mkdirSync(from);
  fs.mkdirSync(to);
  return { from, to };
}

// ── compareImages ─────────────────────────────────────────────

test("compareImages — a byte-different re-encode of the same pixels is unchanged", async () => {
  const pixels = basePixels();
  const a = await png(pixels, W, H, 9);
  const b = await png(pixels, W, H, 1);
  assert.notDeepEqual(a, b);
  const r = await compareImages(a, b);
  assert.equal(r.changed, false);
  assert.equal(r.diffPixels, 0);
});

test("compareImages — per-channel noise within the faint tolerance is unchanged", async () => {
  const pixels = basePixels();
  const noisy = Buffer.from(pixels);
  for (let i = 0; i < noisy.length; i += 4) {
    noisy[i] = Math.min(255, noisy[i] + 4);
    noisy[i + 2] = Math.max(0, noisy[i + 2] - 4);
  }
  const r = await compareImages(await png(pixels), await png(noisy));
  assert.equal(r.changed, false);
  assert.equal(r.diffPixels, 0);
  assert.equal(r.faintFraction, 0);
});

test("compareImages — a broad colour shift below the tolerance is changed by the faint rule", async () => {
  // e.g. a background token moving from #FFFFFF to #F2F2F2 (13 per channel)
  const pixels = basePixels();
  const shifted = Buffer.from(pixels);
  for (let i = 0; i < shifted.length; i += 4) {
    for (const c of [0, 1, 2])
      shifted[i + c] = Math.max(0, shifted[i + c] - 13);
  }
  const r = await compareImages(await png(pixels), await png(shifted));
  assert.equal(r.diffPixels, 0);
  assert.equal(r.changed, true);
  assert.equal(r.reason, "faint");
});

test("compareImages — colour changes under full transparency are unchanged", async () => {
  const pixels = basePixels();
  for (let y = 0; y < 100; y++) {
    for (let x = 0; x < 100; x++) pixels[(y * W + x) * 4 + 3] = 0;
  }
  const recoloured = Buffer.from(pixels);
  for (let y = 0; y < 100; y++) {
    for (let x = 0; x < 100; x++) recoloured[(y * W + x) * 4] = 255;
  }
  const r = await compareImages(await png(pixels), await png(recoloured));
  assert.equal(r.changed, false);
  assert.equal(r.diffPixels, 0);
});

test("compareImages — out-of-range options fail with ImageGateError", async () => {
  const a = await png(basePixels());
  for (const opts of [
    { tileSize: 0 },
    { tileSize: 1.5 },
    { threshold: 0 },
    { tileMinPixels: 0 },
    { tolerance: 255 },
    { faintThreshold: 0 },
  ]) {
    await assert.rejects(compareImages(a, a, opts), ImageGateError);
  }
});

test("compareImages — a few scattered anti-aliasing pixels are unchanged", async () => {
  const pixels = basePixels();
  let scattered = pixels;
  for (const [x, y] of [
    [10, 10],
    [300, 40],
    [500, 200],
    [700, 590],
    [42, 420],
  ]) {
    scattered = paintBlock(scattered, x, y, 2);
  }
  const r = await compareImages(await png(pixels), await png(scattered));
  assert.equal(r.changed, false);
  assert.equal(r.diffPixels, 20);
  assert.ok(r.maxTileDiffPixels < 16);
});

test("compareImages — a small localized change below the global threshold is changed by the tile rule", async () => {
  const pixels = basePixels();
  // 6×6 = 36 px is 0.0075% of 800×600 — under the 0.01% global threshold.
  const edited = paintBlock(pixels, 400, 300, 6);
  const r = await compareImages(await png(pixels), await png(edited));
  assert.ok(r.diffFraction < 0.0001);
  assert.equal(r.changed, true);
  assert.equal(r.reason, "tile");
  assert.equal(r.maxTileDiffPixels, 36);
});

test("compareImages — a small change straddling a tile corner is still caught", async () => {
  const pixels = basePixels();
  // 6×6 centred on (64, 64): split 9/9/9/9 across four aligned 32-px tiles.
  const edited = paintBlock(pixels, 61, 61, 6);
  const r = await compareImages(await png(pixels), await png(edited));
  assert.equal(r.changed, true);
  assert.equal(r.reason, "tile");
  assert.equal(r.maxTileDiffPixels, 36);
});

test("compareImages — a large change is changed by the global fraction", async () => {
  const pixels = basePixels();
  const edited = paintBlock(pixels, 0, 0, 200);
  const r = await compareImages(await png(pixels), await png(edited));
  assert.equal(r.changed, true);
  assert.equal(r.reason, "pixels");
  assert.ok(r.diffFraction > 0.05);
});

test("compareImages — different dimensions are changed", async () => {
  const a = await png(basePixels());
  const b = await png(basePixels(W, H + 2), W, H + 2);
  const r = await compareImages(a, b);
  assert.equal(r.changed, true);
  assert.equal(r.reason, "dimensions");
  assert.deepEqual(r.oldSize, [W, H]);
  assert.deepEqual(r.newSize, [W, H + 2]);
});

// ── acceptImages ──────────────────────────────────────────────

/** `to` holds the docs' images in `stored` format; `from` holds PNG captures. */
async function seedBatch(
  stored: "webp" | "png" = "webp",
): Promise<{ from: string; to: string }> {
  const dirs = tmpDirs();
  const pixels = basePixels();
  const store = async (name: string, buf: Buffer) =>
    fs.writeFileSync(
      path.join(dirs.to, `${name}.${stored}`),
      stored === "webp" ? await encodeLosslessWebp(buf) : buf,
    );
  // same: identical pixels, different bytes
  await store("same", await png(pixels, W, H, 9));
  fs.writeFileSync(
    path.join(dirs.from, "same.png"),
    await png(pixels, W, H, 1),
  );
  // edited: localized change
  await store("edited", await png(pixels));
  fs.writeFileSync(
    path.join(dirs.from, "edited.png"),
    await png(paintBlock(pixels, 100, 100, 10)),
  );
  // fresh: no existing file
  fs.writeFileSync(path.join(dirs.from, "fresh.png"), await png(pixels));
  // a non-PNG in --from is ignored
  fs.writeFileSync(path.join(dirs.from, "notes.txt"), "ignored");
  return dirs;
}

async function rgba(file: string): Promise<Buffer> {
  return sharp(fs.readFileSync(file)).ensureAlpha().raw().toBuffer();
}

test("acceptImages — stores new and changed captures as lossless WebP, skips unchanged ones", async () => {
  const { from, to } = await seedBatch();
  const before = fs.readFileSync(path.join(to, "same.webp"));
  const report = await acceptImages({ from, to });

  assert.equal(report.format, "webp");
  assert.deepEqual(report.summary, {
    new: 1,
    changed: 1,
    unchanged: 1,
    forced: 0,
  });
  const byFile = Object.fromEntries(report.files.map((f) => [f.file, f]));
  assert.equal(byFile["fresh.png"].status, "new");
  assert.equal(byFile["fresh.png"].dest, "fresh.webp");
  assert.equal(byFile["fresh.png"].copied, true);
  assert.equal(byFile["edited.png"].status, "changed");
  assert.equal(byFile["edited.png"].copied, true);
  assert.equal(byFile["same.png"].status, "unchanged");
  assert.equal(byFile["same.png"].copied, false);
  assert.equal(byFile["notes.txt"], undefined);

  assert.deepEqual(fs.readFileSync(path.join(to, "same.webp")), before);
  assert.deepEqual(fs.readdirSync(to).sort(), [
    "edited.webp",
    "fresh.webp",
    "same.webp",
  ]);
  for (const name of ["edited", "fresh"]) {
    const stored = fs.readFileSync(path.join(to, `${name}.webp`));
    assert.equal(stored.toString("ascii", 12, 16), "VP8L");
    assert.deepEqual(
      await rgba(path.join(to, `${name}.webp`)),
      await rgba(path.join(from, `${name}.png`)),
    );
  }
});

test("acceptImages — --format png copies the capture as it is", async () => {
  const { from, to } = await seedBatch("png");
  const before = fs.readFileSync(path.join(to, "same.png"));
  const report = await acceptImages({ from, to, format: "png" });

  assert.equal(report.format, "png");
  assert.deepEqual(report.summary, {
    new: 1,
    changed: 1,
    unchanged: 1,
    forced: 0,
  });
  assert.deepEqual(fs.readFileSync(path.join(to, "same.png")), before);
  assert.deepEqual(
    fs.readFileSync(path.join(to, "edited.png")),
    fs.readFileSync(path.join(from, "edited.png")),
  );
  assert.deepEqual(fs.readdirSync(to).sort(), [
    "edited.png",
    "fresh.png",
    "same.png",
  ]);
});

test("acceptImages — a PNG of the same stem in --to fails and writes nothing", async () => {
  const { from, to } = await seedBatch("png");
  await assert.rejects(
    acceptImages({ from, to }),
    (err: unknown) =>
      err instanceof ImageGateError &&
      /still a PNG/.test(err.message) &&
      /--format png/.test(err.message),
  );
  assert.deepEqual(fs.readdirSync(to).sort(), ["edited.png", "same.png"]);
});

test("acceptImages — --format png next to a stored WebP of the same stem fails and writes nothing", async () => {
  const { from, to } = await seedBatch();
  const before = fs.readdirSync(to).sort();
  await assert.rejects(
    acceptImages({ from, to, format: "png" }),
    (err: unknown) =>
      err instanceof ImageGateError &&
      /already exists/.test(err.message) &&
      /Drop --format png/.test(err.message),
  );
  assert.deepEqual(fs.readdirSync(to).sort(), before);
});

test("acceptImages — an unknown --format fails", async () => {
  const { from, to } = await seedBatch();
  await assert.rejects(
    acceptImages({ from, to, format: "avif" as "webp" }),
    (err: unknown) =>
      err instanceof ImageGateError && /--format/.test(err.message),
  );
});

test("acceptImages — --dry-run reports the same statuses and writes nothing", async () => {
  const { from, to } = await seedBatch();
  const snapshot = () =>
    Object.fromEntries(
      fs.readdirSync(to).map((f) => [f, fs.readFileSync(path.join(to, f))]),
    );
  const before = snapshot();
  const report = await acceptImages({ from, to, dryRun: true });
  assert.equal(report.dryRun, true);
  assert.deepEqual(report.summary, {
    new: 1,
    changed: 1,
    unchanged: 1,
    forced: 0,
  });
  assert.ok(report.files.every((f) => !f.copied));
  assert.deepEqual(snapshot(), before);
});

test("acceptImages — --force stores an unchanged capture and marks it forced", async () => {
  const { from, to } = await seedBatch("png");
  const report = await acceptImages({
    from,
    to,
    force: ["same.png"],
    format: "png",
  });
  const same = report.files.find((f) => f.file === "same.png");
  assert.equal(same?.status, "forced");
  assert.equal(same?.copied, true);
  assert.deepEqual(
    fs.readFileSync(path.join(to, "same.png")),
    fs.readFileSync(path.join(from, "same.png")),
  );
});

test("acceptImages — --force naming a file that was not captured fails", async () => {
  const { from, to } = await seedBatch();
  await assert.rejects(
    acceptImages({ from, to, force: ["missing.png"] }),
    (err: unknown) =>
      err instanceof ImageGateError && /missing\.png/.test(err.message),
  );
});

test("acceptImages — a Git LFS pointer in --to fails with the images:pull hint and copies nothing", async () => {
  const { from, to } = await seedBatch();
  const pointer =
    "version https://git-lfs.github.com/spec/v1\n" +
    "oid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393\n" +
    "size 12345\n";
  fs.writeFileSync(path.join(to, "same.webp"), pointer);
  assert.equal(isLfsPointer(Buffer.from(pointer)), true);

  await assert.rejects(acceptImages({ from, to }), (err: unknown) => {
    assert.ok(err instanceof ImageGateError);
    assert.match(err.message, /Git LFS pointer/);
    assert.match(err.message, /images:pull/);
    return true;
  });
  assert.equal(fs.existsSync(path.join(to, "fresh.webp")), false);
});

test("acceptImages — a Git LFS pointer in --from fails with the images:pull hint", async () => {
  const { from, to } = await seedBatch();
  fs.writeFileSync(
    path.join(from, "same.png"),
    "version https://git-lfs.github.com/spec/v1\noid sha256:00\nsize 1\n",
  );
  await assert.rejects(acceptImages({ from, to }), (err: unknown) => {
    assert.ok(err instanceof ImageGateError);
    assert.match(err.message, /images:pull/);
    return true;
  });
});

test("acceptImages — an undecodable existing file fails instead of being overwritten", async () => {
  const { from, to } = await seedBatch();
  fs.writeFileSync(path.join(to, "same.webp"), "not an image");
  await assert.rejects(
    acceptImages({ from, to }),
    (err: unknown) =>
      err instanceof ImageGateError && /Cannot decode/.test(err.message),
  );
  assert.equal(
    fs.readFileSync(path.join(to, "same.webp"), "utf-8"),
    "not an image",
  );
});

test("acceptImages — a WebP in --from is compared and stored as it is", async () => {
  const { from, to } = tmpDirs();
  const pixels = basePixels();
  const stored = await encodeLosslessWebp(await png(pixels));
  fs.writeFileSync(path.join(to, "same.webp"), stored);
  fs.writeFileSync(path.join(from, "same.webp"), stored);
  const edited = await encodeLosslessWebp(
    await png(paintBlock(pixels, 100, 100, 10)),
  );
  fs.writeFileSync(path.join(to, "edited.webp"), stored);
  fs.writeFileSync(path.join(from, "edited.webp"), edited);

  const report = await acceptImages({ from, to });
  const byFile = Object.fromEntries(report.files.map((f) => [f.file, f]));
  assert.equal(byFile["same.webp"].status, "unchanged");
  assert.equal(byFile["edited.webp"].status, "changed");
  assert.deepEqual(fs.readFileSync(path.join(to, "edited.webp")), edited);
});

test("acceptImages — one name captured as both .png and .webp fails", async () => {
  const { from, to } = tmpDirs();
  const buf = await png(basePixels());
  fs.writeFileSync(path.join(from, "dup.png"), buf);
  fs.writeFileSync(path.join(from, "dup.webp"), await encodeLosslessWebp(buf));
  await assert.rejects(
    acceptImages({ from, to }),
    (err: unknown) =>
      err instanceof ImageGateError && /both \.png and \.webp/.test(err.message),
  );
});
