/**
 * The header menu with the PDFs attached to a version's release
 * (`website.pdfBaseUrl`). A HEAD request to the file's public address gives the
 * size; it does not count against the GitHub API limit.
 */

import { escapeHtml } from "./markdown-extensions.js";
import { toMinPdfFilename } from "./pdf-min-images.js";

/** A file with the letters PDF, drawn as lines so that no font is needed. */
const PDF_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10V4.5A1.5 1.5 0 0 1 7.5 3H14l4.5 4.5V10M14 3v4.5h4.5M3 20.5v-7h2.2a2.1 2.1 0 0 1 0 4.2H3M10 13.5v7h1.4a2.6 2.6 0 0 0 2.6-2.6v-1.8a2.6 2.6 0 0 0-2.6-2.6zM21.5 13.5h-4v7M17.5 17h3.2"/></svg>`;

interface PdfLabels {
  /** The button. */
  menu: string;
  /** `{size}` is in MB. */
  full: string;
  small: string;
  /** A line in small type below the item. */
  fullNote?: string;
  smallNote?: string;
}

const PDF_LABELS: Record<string, PdfLabels> = {
  en: {
    menu: "Download PDF",
    full: "PDF ({size} MB)",
    small: "Light PDF ({size} MB)",
    smallNote: "With lower image quality",
  },
  ko: {
    menu: "PDF 내려받기",
    full: "PDF ({size}MB)",
    small: "가벼운 PDF ({size}MB)",
    smallNote: "그림 화질을 낮춘 버전입니다",
  },
  ja: {
    menu: "PDFをダウンロード",
    full: "PDF（{size}MB）",
    small: "軽量版PDF（{size}MB）",
    smallNote: "画像の画質を下げた版です",
  },
  th: {
    menu: "ดาวน์โหลด PDF",
    full: "PDF ({size} MB)",
    small: "PDF ขนาดเบา ({size} MB)",
    smallNote: "ฉบับที่ลดคุณภาพของรูปภาพ",
  },
};

/** `pdfFilenameTemplate` with its {title}, {version} and {lang} filled in. */
export function formatPdfFilename(
  template: string,
  vars: { title: string; version: string; lang: string },
): string {
  return template
    .replace(/\{title\}/g, vars.title.replace(/\s+/g, "_"))
    .replace(/\{version\}/g, vars.version)
    .replace(/\{lang\}/g, vars.lang);
}

export interface PdfFile {
  href: string;
  bytes: number;
}

export interface ReleasePdfs {
  full?: PdfFile;
  /** The `pdf --min` variant. */
  small?: PdfFile;
}

export interface ReadOptions {
  fetch?: typeof globalThis.fetch;
  retryMs?: number;
}

/** Undefined when there is no such file, and with a warning when it cannot be read. */
async function readPdf(
  href: string,
  { fetch = globalThis.fetch, retryMs = 2_000 }: ReadOptions,
): Promise<PdfFile | undefined> {
  let reason = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    if (attempt > 1) await new Promise((done) => setTimeout(done, retryMs));
    try {
      const response = await fetch(href, {
        method: "HEAD",
        signal: AbortSignal.timeout(10_000),
      });
      if (response.status === 404) return undefined;
      const bytes = Number(response.headers.get("content-length"));
      if (response.ok && bytes > 0) return { href, bytes };
      reason = response.ok ? "no content-length" : `HTTP ${response.status}`;
    } catch (error) {
      reason = (error as Error).message;
    }
  }
  console.warn(`Not in the PDF menu: could not read ${href} (${reason})`);
  return undefined;
}

export async function readReleasePdfs(
  args: {
    /** `website.pdfBaseUrl`, with `{tag}` for the release tag. */
    baseUrl: string | undefined;
    tag: string | undefined;
    filenameTemplate: string;
    title: string;
    lang: string;
  },
  options: ReadOptions = {},
): Promise<ReleasePdfs> {
  const { baseUrl, tag, filenameTemplate, title, lang } = args;
  if (!baseUrl || !tag) return {};
  const filename = formatPdfFilename(filenameTemplate, {
    title,
    version: tag,
    lang,
  });
  const folder = baseUrl.replaceAll("{tag}", tag).replace(/\/+$/, "");
  const [full, small] = await Promise.all(
    [filename, toMinPdfFilename(filename)].map((name) =>
      readPdf(`${folder}/${encodeURIComponent(name)}`, options),
    ),
  );
  return { full, small };
}

/** Empty without a file. `interactions.js` opens and closes the menu. */
export function renderPdfMenu(
  pdfs: ReleasePdfs | undefined,
  lang: string,
): string {
  const labels = PDF_LABELS[lang] ?? PDF_LABELS.en;
  const items = (["full", "small"] as const).flatMap((kind) => {
    const file = pdfs?.[kind];
    if (!file) return [];
    const size = String(Math.max(1, Math.round(file.bytes / 1024 ** 2)));
    const text = escapeHtml(labels[kind].replace("{size}", size));
    const note = labels[`${kind}Note`];
    const noteHtml = note
      ? `<span class="pdf-menu__note">${escapeHtml(note)}</span>`
      : "";
    return `<a class="bai-select__option" role="menuitem" tabindex="-1" href="${escapeHtml(file.href)}">${text}${noteHtml}</a>`;
  });
  if (items.length === 0) return "";
  const name = escapeHtml(labels.menu);
  return `<div class="pdf-menu" data-pdf-menu>
      <button class="bai-iconbtn" type="button" title="${name}" aria-label="${name}" aria-haspopup="menu" aria-expanded="false" aria-controls="pdf-menu-list">${PDF_ICON}</button>
      <div class="bai-select__list pdf-menu__list" id="pdf-menu-list" role="menu" aria-label="${name}" hidden>${items.join("")}</div>
    </div>`;
}
