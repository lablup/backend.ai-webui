/** The steps that run before parsing must leave fenced code as written. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  processAdmonitions,
  processCodeBlockMeta,
} from "./markdown-extensions.js";
import {
  convertIndentedNotes,
  deduplicateH1,
  normalizeRstTables,
  substituteTemplateVars,
} from "./markdown-processor.js";

const preprocess = (markdown: string) =>
  processCodeBlockMeta(
    processAdmonitions(
      convertIndentedNotes(
        normalizeRstTables(
          substituteTemplateVars(deduplicateH1(markdown), "1.2.3"),
        ),
      ),
    ),
  );

const CODE = `# Start the server
curl -X POST \\
  -H "Authorization: $TOKEN" \\
  https://example.com/my\\ file

+-----+
| Hub |
+-----+
# Stop it

   key: value
:::note
\`\`\`bash title="t"`;

describe("Markdown pre-processing — fenced code", () => {
  for (const [name, open, close] of [
    ["backtick fence", "````bash", "````"],
    ["tilde fence", "~~~", "~~~"],
    ["longer fence around a shorter one", "`````md\n```\n# a\n```", "`````"],
    ["indented fence", "   ~~~bash", "   ~~~"],
    ["fence that shows an indented fence", "~~~md\n    ~~~\n# a", "~~~"],
  ]) {
    it(`keeps the text of a ${name}`, () => {
      const markdown = `# Page\n\nBefore \\\n${open}\n${CODE}\n${close}\n\nAfter\n`;
      assert.equal(preprocess(markdown), markdown);
    });
  }

  it("keeps the text of an unclosed fence", () => {
    const markdown = `# Page\n\n~~~bash\n${CODE}\n`;
    assert.equal(preprocess(markdown), markdown);
  });

  it("still processes the text around code", () => {
    assert.equal(
      preprocess(
        "# Page\n\n```sh\n# one\n```\n\n# Second title\na\\ b ```c``` d\\\ne\n\n+---+\n| x |\n+===+\n| y |\n+---+\n",
      ),
      "# Page\n\n```sh\n# one\n```\n\na b ```c``` d e\n\n| x |\n|---|\n| y |\n",
    );
  });

  for (const [name, code] of [
    ["on a list marker line", "- ```bash\n  # c\n  ls\n  ```"],
    ["ended by the end of its list item", "1. ```bash\n   # c"],
    ["ended by the end of its quote", "> ```\n> # c"],
    ["with Windows line endings", "```bash\r\n# c\r\na \\\r\n```\r"],
  ]) {
    it(`processes the text after a fence ${name}`, () => {
      assert.equal(
        preprocess(`# Page\n\n${code}\n\n# Second title\na\\ b`),
        `# Page\n\n${code}\n\na b`,
      );
    });
  }

  it("still replaces template variables inside code", () => {
    assert.equal(
      preprocess("```sh\npull image:|version|\n```"),
      "```sh\npull image:1.2.3\n```",
    );
  });
});
