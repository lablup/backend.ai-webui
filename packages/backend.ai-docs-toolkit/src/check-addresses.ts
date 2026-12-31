/** `docs-toolkit check:addresses`: the address check of `build:web` without a build. */
import fs from "node:fs";
import path from "node:path";
import { loadBookConfig } from "./book-config.js";
import type { ResolvedDocConfig } from "./config.js";
import { processMarkdownFilesForWeb } from "./markdown-processor-web.js";
import {
  ADDRESSES_FILE,
  formatAddresses,
  loadMovedAddresses,
  resolveForwards,
  updateAddresses,
  type PageContent,
} from "./moved-addresses.js";
import { resolvePageUrls } from "./page-address.js";
import { getDocVersion } from "./version.js";

export async function checkAddresses(
  config: ResolvedDocConfig,
  options: { write?: boolean } = {},
): Promise<string[]> {
  const book = loadBookConfig(config.srcDir);
  const moved = loadMovedAddresses(config.srcDir, resolvePageUrls(config));
  if (!moved && !options.write) {
    throw new Error(
      `No ${ADDRESSES_FILE} in ${config.srcDir}; write it with --write.`,
    );
  }
  const sourceIds = config.markdown?.headingIds === "source";
  // As in `generateWebsite`: a heading with `|version|` has the version in its id.
  const { display: version } = getDocVersion(
    config.versionSource,
    config.version,
  );

  const chaptersByLang = new Map<string, PageContent[]>();
  // English first, so that it names the sections in messages.
  const languages = [...book.languages].sort(
    (a, b) => Number(b === "en") - Number(a === "en"),
  );
  for (const lang of languages) {
    chaptersByLang.set(
      lang,
      await processMarkdownFilesForWeb(
        lang,
        book.navigation[lang] ?? [],
        config.srcDir,
        version,
        config,
        // The build reports the links.
        { multiPage: true, silent: true },
      ),
    );
  }

  const languagesOf = new Map<string, string[]>();
  const unusedIn = new Map<string, string[]>();
  let kept = 0;
  let forwarded = 0;
  for (const [lang, chapters] of chaptersByLang) {
    if (!moved) break;
    const result = resolveForwards({ moved, lang, chapters, sourceIds });
    for (const problem of result.problems) {
      languagesOf.set(problem, [...(languagesOf.get(problem) ?? []), lang]);
    }
    for (const line of result.unused) {
      unusedIn.set(line, [...(unusedIn.get(line) ?? []), lang]);
    }
    kept += result.kept;
    for (const { page, anchors } of result.forwards.values()) {
      forwarded += (page ? 1 : 0) + anchors.size;
    }
  }
  // A page may leave the navigation of one language only.
  for (const [line, langs] of unusedIn) {
    if (langs.length === chaptersByLang.size) languagesOf.set(line, langs);
  }
  const problems = Array.from(
    languagesOf,
    ([problem, langs]) => `[${langs.join(" ")}] ${problem}`,
  );
  if (problems.length > 0) {
    console.error(`Old addresses that lead nowhere (${problems.length}):`);
    for (const problem of problems) console.error(`  ${problem}`);
    return problems;
  }
  if (moved) {
    console.log(
      `${kept} addresses in ${chaptersByLang.size} languages lead somewhere, ${forwarded} of them through a forward.`,
    );
  }
  if (options.write) {
    const file = path.join(config.srcDir, ADDRESSES_FILE);
    const next = updateAddresses({ moved, chaptersByLang, sourceIds });
    fs.writeFileSync(file, formatAddresses(next), "utf-8");
    console.log(`Written: ${file}`);
  }
  return problems;
}
