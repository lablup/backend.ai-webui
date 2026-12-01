/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// Kept apart from manualSearch.ts: the always-mounted Assistant shell imports this file.

/** One h1–h3 section of a manual page, as `splitManualMarkdown` cuts it. */
export interface ManualSection {
  page: string;
  pageTitle: string;
  heading: string;
  anchor?: string;
  text: string;
}

/** The hosted manual URL of a section; `manualBaseURL` ends with `/`. */
export function manualSectionURL(
  manualBaseURL: string,
  section: Pick<ManualSection, 'page' | 'anchor'>,
): string {
  return `${manualBaseURL}${section.page}.html${section.anchor ? `#${section.anchor}` : ''}`;
}
