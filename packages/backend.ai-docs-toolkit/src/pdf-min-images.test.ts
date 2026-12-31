import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import {
  PDF_CONTENT_WIDTH_PX,
  displayWidthPx,
  downsampleHtmlImages,
  targetPixelWidth,
  toMinPdfFilename,
} from './pdf-min-images.js';

test('toMinPdfFilename — inserts .min before the extension', () => {
  assert.equal(
    toMinPdfFilename('Backend.AI_WebUI_User_Guide_26.10.2_ko.pdf'),
    'Backend.AI_WebUI_User_Guide_26.10.2_ko.min.pdf',
  );
});

test('displayWidthPx — reads the px width and caps it at the content width', () => {
  assert.equal(displayWidthPx('width:300px'), 300);
  assert.equal(displayWidthPx('width:1460px'), PDF_CONTENT_WIDTH_PX);
  assert.equal(displayWidthPx('width:50%'), PDF_CONTENT_WIDTH_PX);
  assert.equal(displayWidthPx(undefined), PDF_CONTENT_WIDTH_PX);
});

test('targetPixelWidth — scales CSS px (1/96 in) to the DPI', () => {
  assert.equal(targetPixelWidth(96, 120), 120);
  assert.equal(targetPixelWidth(643, 120), 804);
});

async function writePng(dir: string, name: string, width: number) {
  const file = path.join(dir, name);
  await sharp({
    create: { width, height: 100, channels: 4, background: '#3366ccaa' },
  })
    .png()
    .toFile(file);
  return pathToFileURL(file).toString();
}

test('downsampleHtmlImages — re-encodes as JPEG at the target width, keeping the CSS width', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'min-pdf-test-'));
  try {
    const src = await writePng(dir, 'shot.png', 2920);
    const html = `<p><img src="${src}" alt="a" class="doc-image" style="width:1460px" /></p>`;
    const { html: out, stats } = await downsampleHtmlImages(html, {
      dpi: 120,
      quality: 70,
      outDir: path.join(dir, 'out'),
    });
    assert.equal(stats.images, 1);
    const newSrc = out.match(/src="([^"]+)"/)?.[1] ?? '';
    assert.match(newSrc, /\.jpg$/);
    assert.match(out, /style="width:1460px"/);
    const meta = await sharp(fileURLToPath(newSrc)).metadata();
    assert.equal(meta.format, 'jpeg');
    assert.equal(meta.width, targetPixelWidth(PDF_CONTENT_WIDTH_PX, 120));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('downsampleHtmlImages — pins the natural width on images without one, never enlarges, skips SVG', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'min-pdf-test-'));
  try {
    const small = await writePng(dir, 'small.png', 200);
    const svg = pathToFileURL(path.join(dir, 'logo.svg')).toString();
    fs.writeFileSync(fileURLToPath(svg), '<svg xmlns="http://www.w3.org/2000/svg"/>');
    const html = `<img src="${small}" alt="s" /><img src="${svg}" alt="logo" />`;
    const { html: out } = await downsampleHtmlImages(html, {
      dpi: 120,
      quality: 70,
      outDir: path.join(dir, 'out'),
    });
    assert.match(out, /<img style="width:200px" src="[^"]+\.jpg"/);
    assert.ok(out.includes(`src="${svg}"`));
    const newSrc = out.match(/src="([^"]+\.jpg)"/)?.[1] ?? '';
    assert.equal((await sharp(fileURLToPath(newSrc)).metadata()).width, 200);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
