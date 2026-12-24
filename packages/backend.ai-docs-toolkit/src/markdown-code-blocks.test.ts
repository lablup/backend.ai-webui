/** The steps that run before parsing must leave fenced code as written. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  deduplicateH1,
  normalizeRstTables,
  substituteTemplateVars,
} from "./markdown-processor.js";

const preprocess = (markdown: string) =>
  normalizeRstTables(substituteTemplateVars(deduplicateH1(markdown), "1.2.3"));

const CODE = `# Start the server
curl -X POST \\
  -H "Authorization: $TOKEN" \\
  https://example.com/my\\ file

+-----+
| Hub |
+-----+
# Stop it`;

describe("Markdown pre-processing — fenced code", () => {
  for (const [name, open, close] of [
    ["backtick fence", "```bash", "```"],
    ["tilde fence", "~~~", "~~~"],
    ["longer fence around a shorter one", "````md\n```\n# a\n```", "````"],
    ["fence in a list item", "   ```bash", "   ```"],
  ]) {
    it(`keeps the text of a ${name}`, () => {
      const markdown = `# Page\n\nBefore \\\n${open}\n${CODE}\n${close}\n\nAfter\n`;
      assert.equal(preprocess(markdown), markdown);
    });
  }

  it("keeps the text of an unclosed fence", () => {
    const markdown = `# Page\n\n\`\`\`bash\n${CODE}\n`;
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

  it("still replaces template variables inside code", () => {
    assert.equal(
      preprocess("```sh\npull image:|version|\n```"),
      "```sh\npull image:1.2.3\n```",
    );
  });
});
