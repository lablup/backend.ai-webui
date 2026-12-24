/** Which lines of a Markdown file are fenced code. */

/** Blockquote and list markers may stand before the fence. */
const FENCE_RE = /^((?:\s|>|(?:[-*+]|\d{1,9}[.)])(?=\s))*)(`{3,}|~{3,})(.*)$/;

const quoteDepth = (prefix: string): number => prefix.split(">").length - 1;

/** Columns between the last `>` and the text. */
const indentOf = (prefix: string): number =>
  prefix.slice(prefix.lastIndexOf(">") + 1).length;

/**
 * For each line: `open` on the opening fence, `code` on the lines up to and
 * including the closing fence, null elsewhere.
 */
export function fencedCodeLines(
  lines: readonly string[],
): Array<"open" | "code" | null> {
  let open: {
    fence: string;
    quotes: number;
    indent: number;
    /** Text column of the list item when the fence follows its marker. */
    itemIndent: number;
  } | null = null;
  return lines.map((raw) => {
    const line = raw.replace(/\r$/, "");
    const [, prefix = "", fence, rest = ""] = FENCE_RE.exec(line) ?? [];
    if (open) {
      const [leading] = /^[\s>]*/.exec(line) ?? [""];
      const containerEnds =
        quoteDepth(leading) < open.quotes ||
        (line.trim() !== "" && indentOf(leading) < open.itemIndent);
      if (!containerEnds) {
        if (
          fence?.startsWith(open.fence) &&
          rest.trim() === "" &&
          /^[\s>]*$/.test(prefix) &&
          quoteDepth(prefix) === open.quotes &&
          indentOf(prefix) <= open.indent + 3
        ) {
          open = null;
        }
        return "code";
      }
      open = null;
    }
    // The info string of a backtick fence cannot hold a backtick (CommonMark).
    if (!fence || (fence[0] === "`" && rest.includes("`"))) return null;
    const indent = indentOf(prefix);
    open = {
      fence,
      quotes: quoteDepth(prefix),
      indent,
      itemIndent: /[^\s>]/.test(prefix) ? indent : 0,
    };
    return "open";
  });
}

/**
 * Apply `rewrite` to each run of text between fenced code blocks. It gets the
 * run without its last line break, so it cannot join text and code.
 */
export function mapOutsideCode(
  markdown: string,
  rewrite: (prose: string) => string,
): string {
  const lines = markdown.split("\n");
  const kinds = fencedCodeLines(lines);
  const result: string[] = [];
  for (let i = 0; i < lines.length;) {
    const start = i;
    while (i < lines.length && !kinds[i] === !kinds[start]) i++;
    const block = lines.slice(start, i).join("\n");
    result.push(kinds[start] ? block : rewrite(block));
  }
  return result.join("\n");
}
