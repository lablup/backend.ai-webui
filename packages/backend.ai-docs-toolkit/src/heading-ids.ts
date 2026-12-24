/**
 * Heading ids for `markdown.headingIds: source` (ADR 0071): `## Title {#id}`
 * keeps the id as written, other headings use the title alone.
 */

/** Ids the page frame uses itself; scripts and styles look them up. */
export const FRAME_IDS: ReadonlySet<string> = new Set([
  "doc-toc-heading",
  "search-input",
  "search-results",
  "version-switcher",
]);

/**
 * Split a trailing ` {#id}` (also ` {: #id }`) off a heading's Markdown source.
 * The space is required: `${#list}` and `{{#if}}` belong to the title.
 */
export function splitExplicitId(text: string): { text: string; id?: string } {
  const trimmed = text.trimEnd();
  if (!trimmed.endsWith("}")) return { text };
  const open = trimmed.lastIndexOf("{");
  if (!/\s/.test(trimmed[open - 1] ?? "")) return { text };
  const id = trimmed
    .slice(open + 1, -1)
    .replace(/^:/, "")
    .split(/\s+/)
    .find((attr) => attr.startsWith("#") && attr.length > 1);
  // Quotes and brackets would end the attribute the id is written into.
  if (!id || /["'<>&}]/.test(id)) return { text };
  return {
    text: trimmed.slice(0, open).trimEnd(),
    id: id.slice(1).replace(/\\(?=[!-/:-@[-`{-~])/g, ""),
  };
}

/** Unlike `slugify`, keeps underscores, so `backend_sync` stays readable. */
function titleToId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}_\s-]/gu, "")
    .trim()
    .replace(/[-\s]+/g, "-");
}

/**
 * Ids of one page. An id already taken gets `_1`, `_2`, …; explicit ids are
 * passed in first, so a derived id never takes one, nor one of `FRAME_IDS`.
 */
export function createHeadingIds(
  explicitIds: Iterable<string>,
): (title: string) => string {
  const used = new Set([...FRAME_IDS, ...explicitIds]);
  return (title) => {
    const base = titleToId(title);
    let id = base;
    for (let n = 1; !id || used.has(id); n++) id = `${base}_${n}`;
    used.add(id);
    return id;
  };
}
