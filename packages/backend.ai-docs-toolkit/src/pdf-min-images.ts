/**
 * Image downsampling for the low-size ("min") PDF variant (#11916).
 *
 * Screenshots are captured at 2x and embedded losslessly, so the full PDF
 * carries 3-4.5x the pixels each image is drawn at. The min variant
 * re-encodes every raster image as a JPEG just large enough for the width it
 * occupies on the page at a target DPI. The CSS width stays what it was, so
 * layout, outline and tagged structure match the full PDF.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Body width of the A4 page in CSS px (170mm at 96 px/in). */
export const PDF_CONTENT_WIDTH_PX = Math.round((170 * 96) / 25.4);

/** DPI steps tried in order until the PDF fits under the size cap. */
export const MIN_PDF_DPI_STEPS = [120, 110, 96, 80] as const;
export const MIN_PDF_JPEG_QUALITY = 70;
export const MIN_PDF_MAX_BYTES = 10 * 1024 * 1024;

const RASTER_EXT = /\.(?:png|jpe?g|webp)$/i;

type SharpModule = (typeof import('sharp'))['default'];

async function loadSharp(): Promise<SharpModule> {
  try {
    const mod = await import('sharp');
    return (mod.default ?? mod) as SharpModule;
  } catch (err) {
    throw new Error(
      `The min PDF variant needs \`sharp\` to downsample images: ${(err as Error).message}`,
    );
  }
}

/** Turn `{name}.pdf` into `{name}.min.pdf`. */
export function toMinPdfFilename(filename: string): string {
  return filename.replace(/(\.pdf)?$/i, '.min.pdf');
}

/**
 * The CSS width an `<img>` is drawn at, from its inline `width:Npx` style,
 * capped by the content width (`.doc-image { max-width: 100% }`). Images
 * without a px width are assumed to span the content width.
 */
export function displayWidthPx(style: string | undefined): number {
  const match = style?.match(/(?:^|;)\s*width\s*:\s*([\d.]+)px/i);
  const width = match ? Number(match[1]) : PDF_CONTENT_WIDTH_PX;
  return Math.min(width, PDF_CONTENT_WIDTH_PX);
}

/** Pixels needed to draw `cssWidthPx` at `dpi` (CSS px are 1/96 in). */
export function targetPixelWidth(cssWidthPx: number, dpi: number): number {
  return Math.max(1, Math.ceil((cssWidthPx * dpi) / 96));
}

export interface DownsampleOptions {
  dpi: number;
  quality: number;
  /** Directory the re-encoded JPEGs are written to. */
  outDir: string;
}

export interface DownsampleStats {
  images: number;
  sourceBytes: number;
  outputBytes: number;
}

/**
 * Rewrite every local raster `<img>` in `html` to a downsampled JPEG.
 * Images without an explicit px width get one equal to their natural width
 * so that shrinking the file does not shrink them on the page.
 */
export async function downsampleHtmlImages(
  html: string,
  options: DownsampleOptions,
): Promise<{ html: string; stats: DownsampleStats }> {
  const sharp = await loadSharp();
  fs.mkdirSync(options.outDir, { recursive: true });
  const stats: DownsampleStats = { images: 0, sourceBytes: 0, outputBytes: 0 };
  const cache = new Map<string, string>();

  const tags = html.match(/<img\b[^>]*>/gi) ?? [];
  const replacements = new Map<string, string>();

  for (const tag of new Set(tags)) {
    const src = tag.match(/\ssrc="(file:\/\/[^"]+)"/i)?.[1];
    if (!src) continue;
    const filePath = fileURLToPath(src);
    if (!RASTER_EXT.test(filePath) || !fs.existsSync(filePath)) continue;

    const styleMatch = tag.match(/\sstyle="([^"]*)"/i);
    const hasPxWidth = /(?:^|;)\s*width\s*:\s*[\d.]+px/i.test(
      styleMatch?.[1] ?? '',
    );
    const sourceBuf = fs.readFileSync(filePath);
    const meta = await sharp(sourceBuf).metadata();
    const naturalWidth = meta.width ?? PDF_CONTENT_WIDTH_PX;

    let style = styleMatch?.[1];
    if (!hasPxWidth && !/(?:^|;)\s*width\s*:/i.test(style ?? '')) {
      style = `width:${naturalWidth}px${style ? `;${style}` : ''}`;
    }
    const pixelWidth = Math.min(
      naturalWidth,
      targetPixelWidth(displayWidthPx(style), options.dpi),
    );

    const key = `${filePath}|${pixelWidth}`;
    let outUrl = cache.get(key);
    if (!outUrl) {
      const out = await sharp(sourceBuf)
        .resize({ width: pixelWidth, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: options.quality, mozjpeg: true })
        .toBuffer();
      const hash = crypto.createHash('sha1').update(key).digest('hex');
      const outPath = path.join(options.outDir, `${hash.slice(0, 16)}.jpg`);
      fs.writeFileSync(outPath, out);
      outUrl = pathToFileURL(outPath).toString();
      cache.set(key, outUrl);
      stats.images++;
      stats.sourceBytes += sourceBuf.length;
      stats.outputBytes += out.length;
    }

    let next = tag.replace(src, () => outUrl as string);
    if (style !== styleMatch?.[1]) {
      next = styleMatch
        ? next.replace(styleMatch[0], () => ` style="${style}"`)
        : next.replace(/^<img\b/i, () => `<img style="${style}"`);
    }
    replacements.set(tag, next);
  }

  const out = html.replace(/<img\b[^>]*>/gi, (tag) => replacements.get(tag) ?? tag);
  return { html: out, stats };
}
