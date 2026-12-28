/**
 * llms.txt builder, following the llms.txt proposal v2.1
 * (https://llmstxt.org/): an H1, an optional `>` summary, then one H2
 * section per group, each holding a file list of `- [name](url)` links.
 * Links are written as given; relative ones resolve against the file's URL.
 */

export interface LlmsTxtLink {
  title: string;
  url: string;
  notes?: string;
}

export interface LlmsTxtSection {
  title: string;
  links: LlmsTxtLink[];
}

export interface BuildLlmsTxtOptions {
  title: string;
  summary?: string;
  sections: LlmsTxtSection[];
}

/** Collapse whitespace so a value cannot break out of its single line. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function escapeLinkText(value: string): string {
  return oneLine(value).replace(/[\\[\]]/g, (ch) => `\\${ch}`);
}

function escapeLinkUrl(value: string): string {
  return value.replace(
    /[\s()]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`,
  );
}

/**
 * One section per navigation category, linking each published page's
 * `<slug>.md`. Items without a published page are dropped; an anonymous
 * category (flat `navigation`) takes `fallbackCategory` as its heading.
 */
export function llmsSectionsFromNav(
  navGroups: ReadonlyArray<{
    category: string;
    section?: string;
    items: ReadonlyArray<{ path: string }>;
  }>,
  publishedTitleBySlug: ReadonlyMap<string, string>,
  slugFor: (navPath: string) => string,
  fallbackCategory: string,
): LlmsTxtSection[] {
  const sections: LlmsTxtSection[] = [];
  const looseBySection = new Map<string, LlmsTxtSection>();
  for (const { category, section, items } of navGroups) {
    const links = items.flatMap((item) => {
      const slug = slugFor(item.path);
      const title = publishedTitleBySlug.get(slug);
      return title === undefined ? [] : [{ title, url: `${slug}.md` }];
    });
    const title = [section, category].filter(Boolean).join(": ");
    if (section === undefined || category) {
      sections.push({ title: title || fallbackCategory, links });
      continue;
    }
    // Pages outside a category form one list, however the categories split them.
    const loose = looseBySection.get(section);
    if (loose) {
      loose.links.push(...links);
    } else {
      const entry = { title, links };
      looseBySection.set(section, entry);
      sections.push(entry);
    }
  }
  return sections;
}

export function buildLlmsTxt(opts: BuildLlmsTxtOptions): string {
  const lines: string[] = [`# ${oneLine(opts.title)}`];
  const summary = opts.summary ? oneLine(opts.summary) : "";
  if (summary) lines.push("", `> ${summary}`);
  for (const section of opts.sections) {
    if (section.links.length === 0) continue;
    lines.push("", `## ${oneLine(section.title)}`, "");
    for (const link of section.links) {
      const notes = link.notes ? oneLine(link.notes) : "";
      lines.push(
        `- [${escapeLinkText(link.title)}](${escapeLinkUrl(link.url)})` +
          (notes ? `: ${notes}` : ""),
      );
    }
  }
  return lines.join("\n") + "\n";
}
