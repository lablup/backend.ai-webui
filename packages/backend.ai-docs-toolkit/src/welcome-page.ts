/**
 * The welcome page: `src/<lang>/<website.welcomePage>`, a YAML file that takes
 * the place of the generated home page of that language.
 *
 *   title: Example User Guide
 *   description: One or two sentences.
 *   eyebrow: User manual              # optional line above the title; leave out what the title says
 *   tasksTitle: Common tasks          # optional heading above the tasks
 *   tasks:                            # boxes under the title
 *     - { title: Start a session, note: Compute Sessions, link: sessions.md }
 *   sections:
 *     - type: cards                   # icon, title, description, action
 *       title: Guides by feature
 *       items: [{ title, description, link, icon?, action? }]
 *     - type: goals                   # a sentence on the left, its page on the right
 *     - type: steps                   # numbered; items: [{ title, description?, link? }]
 *     - type: links                   # rows of cards, for other documents
 *       half: true                    # two halves in a row stand side by side
 *
 * `link` is a navigation path, `#anchor` included, or an `https://` address. Texts are plain text.
 */
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { escapeHtml } from "./markdown-extensions.js";
import { RESERVED_HOME_SLUG } from "./markdown-processor.js";
import type { PageUrls } from "./page-address.js";
import {
  externalMark,
  isExternalLink,
  resolveSiteLink,
  siteLinkAttrs,
  type FindPage,
  type SiteLink,
} from "./site-links.js";

const SECTION_TYPES = ["cards", "goals", "steps", "links"] as const;
type SectionType = (typeof SECTION_TYPES)[number];

const stroke = (d: string): string =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/** Icons that a card can name. */
export const WELCOME_ICONS: Readonly<Record<string, string>> = {
  book: stroke(
    '<path d="M12 6v14M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2Z"/>',
  ),
  box: stroke(
    '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  ),
  chart: stroke(
    '<path d="M4 4v16h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  ),
  chat: stroke(
    '<path d="M4 5h16v11H11l-5 4v-4H4V5Z"/><path d="M8 9h8M8 12h5"/>',
  ),
  code: stroke('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  folder: stroke('<path d="M3 6h6l2 2.5h10V19H3V6Z"/>'),
  globe: stroke(
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  ),
  play: stroke(
    '<circle cx="12" cy="12" r="8.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5v-7Z"/>',
  ),
  server: stroke(
    '<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/>',
  ),
  settings: stroke(
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  ),
  terminal: stroke(
    '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>',
  ),
  users: stroke(
    '<circle cx="9" cy="8" r="3.5"/><path d="M3 19.5c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16 5a3.5 3.5 0 0 1 0 6.5M17.5 14.5c2.3.7 3.5 2.5 3.5 5"/>',
  ),
};

interface WelcomeItem {
  title: string;
  description?: string;
  /** Second line of a pill, or the page name on the right of a goal. */
  note?: string;
  action?: string;
  icon?: string;
  link?: SiteLink;
}

interface WelcomeSection {
  type: SectionType;
  title: string;
  description?: string;
  half: boolean;
  items: WelcomeItem[];
}

export interface WelcomePage {
  title: string;
  description?: string;
  eyebrow?: string;
  tasksTitle?: string;
  tasks: WelcomeItem[];
  sections: WelcomeSection[];
}

const PAGE_KEYS = [
  "title",
  "description",
  "eyebrow",
  "tasksTitle",
  "tasks",
  "sections",
];
const SECTION_KEYS = ["type", "title", "description", "half", "items"];
const ITEM_KEYS = ["title", "description", "note", "action", "icon", "link"];

type Fields = Record<string, unknown>;

/** An object with no other keys than `keys`, so that a typing error is not lost. */
function fields(value: unknown, keys: string[], where: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${where}: expected a map`);
  }
  const unknown = Object.keys(value).filter((key) => !keys.includes(key));
  if (unknown.length > 0) {
    throw new Error(
      `${where}: unknown key "${unknown[0]}", expected one of ${keys.join(", ")}`,
    );
  }
  return value as Fields;
}

function text(value: unknown, where: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${where}: expected a text`);
  }
  return value.trim();
}

const optionalText = (value: unknown, where: string): string | undefined =>
  value === undefined ? undefined : text(value, where);

function list(value: unknown, where: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${where}: expected a list`);
  return value;
}

export interface LoadWelcomeOptions {
  /** Pages of this language. */
  findPage: FindPage;
  pageUrls: PageUrls;
  /** Called for a link to a page or anchor that this language does not have; the item is left out. */
  onMissingPage: (link: string, where: string) => void;
  /** Leave out links to other sites, for an offline copy. */
  offline?: boolean;
}

/** Undefined when the language has no such file. */
export function loadWelcomePage(
  langDir: string,
  fileName: string,
  options: LoadWelcomeOptions,
): WelcomePage | undefined {
  if (!/^[\w-][\w.-]*\.ya?ml$/.test(fileName)) {
    throw new Error(
      `website.welcomePage must be the name of a .yaml file, got ${JSON.stringify(fileName)}`,
    );
  }
  const file = path.join(langDir, fileName);
  if (!fs.existsSync(file)) return undefined;
  const name = `${path.basename(langDir)}/${fileName}`;

  const items = (
    raw: unknown,
    where: string,
    linkRequired: boolean,
  ): WelcomeItem[] =>
    list(raw, where).flatMap((entry, i) => {
      const at = `${where}[${i}]`;
      const f = fields(entry, ITEM_KEYS, at);
      const item: WelcomeItem = {
        title: text(f.title, `${at}.title`),
        description: optionalText(f.description, `${at}.description`),
        note: optionalText(f.note, `${at}.note`),
        action: optionalText(f.action, `${at}.action`),
        icon: optionalText(f.icon, `${at}.icon`),
      };
      if (item.icon !== undefined && !Object.hasOwn(WELCOME_ICONS, item.icon)) {
        throw new Error(
          `${at}.icon: unknown icon "${item.icon}", expected one of ${Object.keys(WELCOME_ICONS).join(", ")}`,
        );
      }
      if (f.link === undefined && !linkRequired) return [item];
      // A step stays without its link; anything else is only a link.
      if (options.offline && isExternalLink(f.link)) {
        return linkRequired ? [] : [item];
      }
      const link = resolveSiteLink(
        f.link,
        at,
        RESERVED_HOME_SLUG,
        options.findPage,
        options.pageUrls,
      );
      if (!link) {
        options.onMissingPage(String(f.link), at);
        return [];
      }
      return [{ ...item, link }];
    });

  const page = fields(
    parseYaml(fs.readFileSync(file, "utf-8")),
    PAGE_KEYS,
    name,
  );
  return {
    title: text(page.title, `${name}: title`),
    description: optionalText(page.description, `${name}: description`),
    eyebrow: optionalText(page.eyebrow, `${name}: eyebrow`),
    tasksTitle: optionalText(page.tasksTitle, `${name}: tasksTitle`),
    tasks:
      page.tasks === undefined ? [] : items(page.tasks, `${name}: tasks`, true),
    sections: (page.sections === undefined
      ? []
      : list(page.sections, `${name}: sections`)
    ).flatMap((entry, i) => {
      const at = `${name}: sections[${i}]`;
      const f = fields(entry, SECTION_KEYS, at);
      const type = f.type as SectionType;
      if (!SECTION_TYPES.includes(type)) {
        throw new Error(
          `${at}.type must be one of ${SECTION_TYPES.join(", ")}, got ${JSON.stringify(f.type)}`,
        );
      }
      const section: WelcomeSection = {
        type,
        title: text(f.title, `${at}.title`),
        description: optionalText(f.description, `${at}.description`),
        half: f.half === true,
        items: items(f.items, `${at}.items`, type !== "steps"),
      };
      return section.items.length > 0 ? [section] : [];
    }),
  };
}

const ARROW = `<svg class="welcome-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const p = (className: string, value: string | undefined): string =>
  value ? `<p class="${className}">${escapeHtml(value)}</p>` : "";
const span = (className: string, value: string | undefined): string =>
  value ? `<span class="${className}">${escapeHtml(value)}</span>` : "";

function renderItem(
  type: SectionType,
  item: WelcomeItem,
  lang: string,
): string {
  const mark = item.link ? externalMark(item.link, lang) : "";
  const attrs = item.link ? siteLinkAttrs(item.link) : "";
  const icon = item.icon
    ? `<span class="welcome-icon">${WELCOME_ICONS[item.icon]}</span>`
    : "";
  const title = escapeHtml(item.title);
  switch (type) {
    case "cards":
      return `<li><a class="welcome-card" ${attrs}>${icon}<span class="welcome-card__title">${title}${item.action ? "" : mark}</span>${span("welcome-card__text", item.description)}${item.action ? `<span class="welcome-card__action">${escapeHtml(item.action)}${mark || ARROW}</span>` : ""}</a></li>`;
    case "goals":
      return `<li><a class="welcome-goal" ${attrs}><span class="welcome-goal__want">${title}</span>${ARROW}<span class="welcome-goal__page">${span("welcome-goal__name", item.note)}${mark}${span("welcome-goal__text", item.description)}</span></a></li>`;
    case "links":
      return `<li><a class="welcome-row" ${attrs}>${icon}<span class="welcome-row__body"><span class="welcome-row__title">${title}${mark}</span>${span("welcome-row__text", item.description)}</span>${item.link?.external ? "" : ARROW}</a></li>`;
    case "steps":
      return `<li><span class="welcome-step__body">${item.link ? `<a ${attrs}>${title}${mark}</a>` : `<span class="welcome-step__title">${title}</span>`}${span("welcome-step__text", item.description)}</span></li>`;
  }
}

function renderSection(
  section: WelcomeSection,
  index: number,
  lang: string,
): string {
  const id = `welcome-section-${index}`;
  const tag = section.type === "steps" ? "ol" : "ul";
  return `<section class="welcome-section" aria-labelledby="${id}">
        <h2 class="welcome-section__title" id="${id}">${escapeHtml(section.title)}</h2>
        ${p("welcome-section__text", section.description)}
        <${tag} class="welcome-list welcome-list--${section.type}">
          ${section.items.map((item) => renderItem(section.type, item, lang)).join("\n          ")}
        </${tag}>
      </section>`;
}

/** The content of `<main>`. `versionHtml` is the version switcher, which has no sidebar to live in here. */
export function renderWelcomePage(
  page: WelcomePage,
  lang: string,
  versionHtml: string,
): string {
  const rendered = page.sections.map((section, i) =>
    renderSection(section, i, lang),
  );
  const bands: string[] = [];
  for (let i = 0; i < page.sections.length; i++) {
    const paired = page.sections[i].half && page.sections[i + 1]?.half;
    bands.push(
      `<div class="welcome-band${paired ? " welcome-band--halves" : ""}">
      ${rendered[i]}${paired ? `\n      ${rendered[i + 1]}` : ""}
    </div>`,
    );
    if (paired) i++;
  }
  const tasks = page.tasks
    .map(
      (task) =>
        `<li><a class="welcome-task" ${siteLinkAttrs(task.link!)}><span class="welcome-task__title">${escapeHtml(task.title)}${externalMark(task.link!, lang)}</span>${span("welcome-task__note", task.note)}</a></li>`,
    )
    .join("\n          ");
  const tasksTitle =
    tasks && page.tasksTitle
      ? `<h2 class="welcome-tasks__title" id="welcome-tasks-title">${escapeHtml(page.tasksTitle)}</h2>\n        `
      : "";
  const title = `<h1 class="welcome-hero__title">${escapeHtml(page.title)}</h1>`;
  // Without an eyebrow the version switcher stands beside the title.
  const top = page.eyebrow
    ? `<div class="welcome-hero__top">${p("welcome-hero__eyebrow", page.eyebrow)}${versionHtml}</div>
        ${title}`
    : `<div class="welcome-hero__top welcome-hero__top--title">${versionHtml}${title}</div>`;
  return `<div class="welcome-hero">
      <div class="welcome-hero__inner">
        ${top}
        ${p("welcome-hero__text", page.description)}
        ${tasks ? `${tasksTitle}<ul class="welcome-tasks"${tasksTitle ? ' aria-labelledby="welcome-tasks-title"' : ""}>\n          ${tasks}\n        </ul>` : ""}
      </div>
    </div>
    ${bands.join("\n    ")}`;
}
