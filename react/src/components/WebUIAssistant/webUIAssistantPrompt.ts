/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelsFetchError } from '../Chat/openAIModels';
import { manualSectionURL, type ManualSection } from './manualSection';

/** `userConfig` key holding each user's own connection. */
export const WEBUI_ASSISTANT_CONFIG_KEY = 'webuiAssistant';
/** `customEndpointKeyStore` id of the assistant's API key, which stays in memory. */
export const WEBUI_ASSISTANT_KEY_ID = 'webui-assistant';

/** An OpenAI-compatible endpoint, picked from a deployment or typed in; the key is not saved. */
export interface WebUIAssistantConnection {
  /** OpenAI base URL, ending in `/v1` for a deployment. */
  baseURL: string;
  /** Set when the endpoint is a Backend.AI deployment. */
  deploymentId?: string;
  /** A custom endpoint needs a key; ignored for a deployment (ADR 0077). */
  hasApiKey?: boolean;
}

/** OpenAI base URL of a deployment, as the chat page builds it (`<endpoint>/v1`). */
export const deploymentBaseURL = (endpointURL: string) => {
  try {
    return new URL('v1', endpointURL).toString();
  } catch {
    return undefined;
  }
};

/** The endpoint refused the key, as opposed to not being reachable or ready yet. */
export const isAuthRejected = (error?: ModelsFetchError) =>
  error?.kind === 'http' && (error.status === 401 || error.status === 403);

export const WEBUI_ASSISTANT_EXCERPT_COUNT = 5;
// ~1,800 chars ≈ 450–900 tokens per excerpt keeps five excerpts inside an 8k window.
const MAX_EXCERPT_CHARS = 1800;

export interface AssistantPageContext {
  /** WebUI route path, e.g. `/project/default/session`. */
  path: string;
  /** Manual page the help button opens for this route; absent when help is hidden. */
  manualURL?: string;
  /** `manualURL` is a fixed address set by the administrator, with no manual to read. */
  isManualFixed?: boolean;
}

const currentPageSection = (page: AssistantPageContext) =>
  `## Current page\nWebUI path: ${page.path}` +
  (!page.manualURL
    ? ''
    : page.isManualFixed
      ? `\nManual: ${page.manualURL} (the user manual of this installation; it cannot be searched, so link it when the user needs more than you can answer)`
      : `\nManual page: ${page.manualURL}`);

const FIXED_MANUAL_NOTE =
  '## Manual excerpts\n(This installation provides no searchable manual. Answer without manual references, never invent menus, buttons or settings, and do not claim the manual lacks the topic.)';

const SEARCH_UNREADABLE_NOTE =
  '(Only the current page could be read; the rest of the manual is not available right now. Do not claim the manual lacks the topic.)';

export function buildAssistantSystemPrompt({
  basePrompt,
  page,
  excerpts,
  isSearchUnreadable = false,
  manualBaseURL,
}: {
  basePrompt: string;
  page?: AssistantPageContext;
  /** `null` when the search index or every page picked for the question could not be read. */
  excerpts: ManualSection[] | null;
  /** The search found no readable page, so `excerpts` holds at most the current page's section. */
  isSearchUnreadable?: boolean;
  manualBaseURL: string;
}): string {
  const parts = [basePrompt.trim()];
  if (page) parts.push(currentPageSection(page));
  parts.push(
    page?.isManualFixed
      ? FIXED_MANUAL_NOTE
      : excerpts === null
        ? '## Manual excerpts\n(The manual is not available right now. Answer without manual references and do not claim the manual lacks the topic.)'
        : excerpts.length === 0
          ? '## Manual excerpts\n(No manual section matched this question.)'
          : [
              '## Manual excerpts',
              ...(isSearchUnreadable ? [SEARCH_UNREADABLE_NOTE] : []),
              ...excerpts.map((section, i) => {
                const text =
                  section.text.length > MAX_EXCERPT_CHARS
                    ? `${section.text.slice(0, MAX_EXCERPT_CHARS)}…`
                    : section.text;
                return `### [${i + 1}] ${section.pageTitle} › ${section.heading}\nURL: ${manualSectionURL(manualBaseURL, section)}\n\n${text}`;
              }),
            ].join('\n\n'),
  );
  return parts.join('\n\n');
}

/**
 * The search hits plus the current page's section in the last place; `null`
 * only when the pages were unreadable and there is no page section either.
 */
export function mergeExcerpts(
  hits: ManualSection[] | null,
  pageSection: ManualSection | undefined,
): ManualSection[] | null {
  if (hits === null) return pageSection ? [pageSection] : null;
  return pageSection && !hits.includes(pageSection)
    ? [...hits.slice(0, WEBUI_ASSISTANT_EXCERPT_COUNT - 1), pageSection]
    : hits;
}

/** A manual excerpt as the answer cites it: `[n]` is its 1-based position in the prompt. */
export interface ManualReference {
  title: string;
  url: string;
}

export const manualReferencesOf = (
  excerpts: ReadonlyArray<ManualSection>,
  manualBaseURL: string,
): Array<ManualReference> =>
  excerpts.map((section) => ({
    title: `${section.pageTitle} › ${section.heading}`,
    url: manualSectionURL(manualBaseURL, section),
  }));

/**
 * Turns `[n] title` lines into links to excerpt n: a small model copies the
 * excerpt heading and drops the URL it was asked to link.
 */
export function linkManualReferences(
  text: string,
  references: ReadonlyArray<ManualReference>,
): string {
  if (!references.length) return text;
  return text.replace(
    /^(\s*(?:[-*]\s+)?)\[(\d+)\](?!\()[ \t]*(.*)$/gm,
    (line, prefix: string, index: string, label: string) => {
      const reference = references[Number(index) - 1];
      if (!reference || label.includes('](')) return line;
      const title = (
        label.trim().replace(/[.,;]+$/, '') || reference.title
      ).replace(/[[\]]/g, '');
      return `${prefix}[${title}](${reference.url})`;
    },
  );
}

const LINK = String.raw`\[[^\]\n]+\]\([^()\s]*(?:\([^()\s]*\)[^()\s]*)*(?:\s+"[^"\n]*")?\)`;
// A line made only of links (after an optional bullet or a short `References:` label).
const LINK_LINE = new RegExp(
  // One `[ \t]*` per gap: two around the optional punctuation backtrack exponentially.
  String.raw`^( {0,3})((?:[-*][ \t]+)?)([^\[\]\n]{1,40}:[ \t]*)?((?:${LINK}[ \t]*(?:[.,;][ \t]*)?)+)$`,
);
const PUNCT_LINE = /^[ \t]*[.,;][ \t]*$/;
const FENCE = /^ {0,3}(```|~~~)/;

/**
 * Puts each link of a links-only line on its own line, without the punctuation a
 * model writes between and after them (`[A](u). [B](u).`). Prose and code stay as is.
 */
export function tidyReferenceLinks(text: string): string {
  const lines = text.split('\n');
  const isLinkLine = (line?: string) => !!line && LINK_LINE.test(line);
  const out: string[] = [];
  let bareLinkBefore = false;
  let fence: string | null = null;
  lines.forEach((line, i) => {
    const fenceMark = FENCE.exec(line)?.[1];
    if (fenceMark && (fence === null || fence === fenceMark)) {
      fence = fence === null ? fenceMark : null;
      bareLinkBefore = false;
      out.push(line);
      return;
    }
    const match = fence === null ? LINK_LINE.exec(line) : null;
    if (!match) {
      if (
        fence === null &&
        PUNCT_LINE.test(line) &&
        (isLinkLine(lines[i - 1]) || isLinkLine(lines[i + 1]))
      ) {
        return;
      }
      bareLinkBefore = false;
      out.push(line);
      return;
    }
    const [, indent, bullet, label, body] = match;
    if (label) {
      out.push(`${indent}${bullet}${label.trim()}`);
      bareLinkBefore = true;
    }
    for (const link of body.match(new RegExp(LINK, 'g')) ?? []) {
      if (bullet && !label) {
        out.push(`${indent}${bullet}${link}`);
        bareLinkBefore = false;
        continue;
      }
      // Two trailing spaces: a hard break, so consecutive links stay on separate lines.
      if (bareLinkBefore) out[out.length - 1] += '  ';
      out.push(`${indent}${link}`);
      bareLinkBefore = true;
    }
  });
  return out.join('\n');
}

/** Splits `https://…/<lang>/<page>.html#<anchor>` into the section key it points at. */
export function parseManualTarget(
  url: string,
): { page: string; anchor?: string } | null {
  const match = /\/([^/#?]+)\.html(?:#([^?]*))?$/.exec(url);
  return match ? { page: match[1], anchor: match[2] || undefined } : null;
}

/** The tool-calling prompt: the fixed instructions plus the page the user is on. */
export const buildToolSystemPrompt = (
  basePrompt: string,
  page: AssistantPageContext,
): string => `${basePrompt.trim()}\n\n${currentPageSection(page)}`;
