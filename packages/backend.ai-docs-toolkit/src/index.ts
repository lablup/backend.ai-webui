/**
 * backend.ai-docs-toolkit
 *
 * A reusable documentation toolkit for generating PDFs and web previews
 * from Markdown content. Supports multilingual documentation, admonitions,
 * code block titles/highlighting, CJK fonts, and configurable theming.
 */

// ── Config ──────────────────────────────────────────────────────
export type {
  DocConfig,
  AgentConfig,
  WebsiteConfig,
  CodeConfig,
  ToolkitConfig,
  ResolvedDocConfig,
  VersionEntry,
  VersionSource,
  OgConfig,
  ResolvedCodeConfig,
} from "./config.js";
export {
  resolveConfig,
  loadToolkitConfig,
  WEBSITE_LABELS,
  DEFAULT_CODE_LIGHT_THEME,
} from "./config.js";

// ── Shiki Code Highlighting (F4) ────────────────────────────────
export { highlight as highlightCode } from "./shiki-highlighter.js";
export type {
  ShikiHighlightOptions,
  ShikiHighlightResult,
} from "./shiki-highlighter.js";

// ── Versioned docs (F6) ─────────────────────────────────────────
export type {
  Version,
  LoadedVersions,
  ResolvedVersionSource,
  PageEnumerationRow,
} from "./versions.js";
export {
  loadVersions,
  findLatest,
  resolveVersionSource,
  canonicalPathFor,
  VersionPageRegistry,
  standaloneLabelFor,
  standaloneVersions,
} from "./versions.js";

// ── Theme ───────────────────────────────────────────────────────
export type { PdfTheme } from "./theme.js";
export { defaultTheme, loadTheme } from "./theme.js";

// ── Markdown Processing ─────────────────────────────────────────
export type { Chapter, Heading } from "./markdown-processor.js";
export {
  processMarkdownFiles,
  processCatalogMarkdownForPdf,
  RESERVED_HOME_SLUG,
  slugify,
  slugFromNavPath,
  resolveMarkdownPath,
} from "./markdown-processor.js";
export type {
  AnchorEntry,
  AnchorRegistry,
  LinkDiagnostic,
  WebProcessingOptions,
} from "./markdown-processor-web.js";
export {
  processMarkdownFilesForWeb,
  processCatalogMarkdownForWeb,
} from "./markdown-processor-web.js";

// ── Markdown Extensions ─────────────────────────────────────────
export {
  processAdmonitions,
  processCodeBlockMeta,
  parseHighlightLines,
  escapeHtml,
  stripHtmlTags,
  getFigureLabel,
  parseImageSizeHint,
  getAdmonitionTitle,
  ADMONITION_TYPES,
  ADMONITION_ICONS,
  ADMONITION_TITLES,
} from "./markdown-extensions.js";
export type { AdmonitionType } from "./markdown-extensions.js";

// ── HTML Builders ───────────────────────────────────────────────
export type { DocMetadata } from "./html-builder.js";
export { buildFullDocument } from "./html-builder.js";
export type { WebDocMetadata } from "./html-builder-web.js";
export { buildWebDocument } from "./html-builder-web.js";
export type {
  LanguagePeer,
  LanguagePickerPageOptions,
  LlmsHeadLinks,
  PageAssets,
  PageSeoContext,
  PageVersionContext,
  RootRedirectIndexPageOptions,
  WebPageContext,
  WebsiteMetadata,
} from "./website-builder.js";
export type { HomePageContext } from "./website-builder.js";
export {
  applyImageAttributes,
  buildHomePage,
  buildIndexPage,
  buildLanguagePickerPage,
  buildRootRedirectIndexPage,
  buildWebPage,
} from "./website-builder.js";

// ── Book Config (shared loader for book.config.yaml) ────────────
export type {
  NavGroup,
  NavItem,
  NormalizedBookConfig,
  RawBookConfig,
  RawNavigation,
} from "./book-config.js";
export {
  loadBookConfig,
  normalizeTitle,
  resolveBookSummary,
  resolveBookTitle,
} from "./book-config.js";

// ── SEO (F2) ────────────────────────────────────────────────────
export type { OgTagOptions, TwitterCardOptions, JsonLdOptions } from "./seo.js";
export {
  extractDescription,
  truncateForDescription,
  buildOgTags,
  buildTwitterCard,
  buildJsonLd,
  joinBaseUrl,
  DEFAULT_DESCRIPTION_CHAR_LIMIT,
} from "./seo.js";
export type { BuildSitemapOptions } from "./sitemap.js";
export { buildSitemapXml } from "./sitemap.js";
export type { BuildRobotsTxtOptions } from "./robots-txt.js";
export { buildRobotsTxt } from "./robots-txt.js";
export type {
  BuildLlmsTxtOptions,
  LlmsTxtLink,
  LlmsTxtSection,
} from "./llms-txt.js";
export { buildLlmsTxt, llmsSectionsFromNav } from "./llms-txt.js";
export type {
  PublishMarkdownOptions,
  PublishedMarkdown,
} from "./markdown-publish.js";
export {
  anchorPageResolver,
  rewriteMarkdownForPublish,
} from "./markdown-publish.js";
export type { RenderedOgImage } from "./og-image-renderer.js";
export { renderDefaultOgImage, copyUserOgImage } from "./og-image-renderer.js";

// ── PDF Rendering ───────────────────────────────────────────────
export type { RenderOptions } from "./pdf-renderer.js";
export { renderPdf } from "./pdf-renderer.js";

// ── PDF Generation ──────────────────────────────────────────────
export { generatePdf } from "./generate-pdf.js";
export type { GeneratePdfOptions } from "./generate-pdf.js";

// ── Website Generation ──────────────────────────────────────────
export { generateWebsite } from "./website-generator.js";
export type { GenerateWebsiteOptions } from "./website-generator.js";

// ── Image Optimization (FR-2722) ────────────────────────────────
export {
  optimizeImage,
  rewriteImageTagsToPicture,
  newOptimizeImageStats,
  recordOptimizeStat,
  formatOptimizeSummary,
  SIZE_THRESHOLD_BYTES,
} from "./image-optimizer.js";
export type {
  OptimizeImageOptions,
  OptimizeImageResult,
  OptimizeImageStats,
  ImageVariantInfo,
} from "./image-optimizer.js";

// ── Search Index ────────────────────────────────────────────────
export { buildSearchIndex, tokenize } from "./search-index-builder.js";
export type {
  SearchDocument,
  SearchIndex,
  SearchIndexEntry,
} from "./search-index-builder.js";

// ── Preview Servers ─────────────────────────────────────────────
export { startPreviewServer } from "./preview-server.js";
export type { PreviewServerOptions } from "./preview-server.js";
export { startHtmlPreviewServer } from "./preview-server-web.js";
export type { HtmlPreviewOptions } from "./preview-server-web.js";
export { startWebsitePreviewServer } from "./preview-server-website.js";
export type { WebsitePreviewOptions } from "./preview-server-website.js";

// ── Styles ──────────────────────────────────────────────────────
export { generatePdfStyles } from "./styles.js";
export { generateWebStyles, generateWebsiteStyles } from "./styles-web.js";

// ── Version ─────────────────────────────────────────────────────
export { getDocVersion } from "./version.js";

// ── Git LFS pointer guard ───────────────────────────────────────
export {
  assertNoLfsPointers,
  findLfsPointerFiles,
  isLfsPointerFile,
  LfsPointerError,
} from "./lfs-pointer.js";

// ── Sample Content ──────────────────────────────────────────────
export { buildThemeInfoChapter } from "./sample-content.js";
export { getCatalogMarkdown } from "./sample-content-markdown.js";

// ── Screenshot visual-change gate ───────────────────────────────
export {
  acceptImages,
  compareImages,
  isLfsPointer,
  ImageGateError,
} from "./image-gate.js";
export type {
  AcceptImagesOptions,
  CompareOptions,
  CompareResult,
  GateFileResult,
  GateReport,
  GateStatus,
} from "./image-gate.js";
