import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const { checkRulePaths } = await import("./check-rule-paths.mjs");

const SCOPED = '---\npaths:\n  - "react/**"\n---\n\n# Rule\n';

describe("checkRulePaths", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rule-paths-"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const problems = (
    files: Record<string, string>,
    exempt: Record<string, string> = {},
  ): string[] => {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    return checkRulePaths(dir, exempt).problems;
  };

  it("passes rule files that have paths", () => {
    expect(
      problems({
        "a.md": SCOPED,
        "nested/b.md": '---\ndescription: d\npaths: "e2e/**"\n---\n',
      }),
    ).toEqual([]);
  });

  it("fails a file without paths, also one that names paths in its body", () => {
    expect(
      problems({
        "a.md": "# Rule\n\npaths:\n  - x\n",
        "nested/b.md": "---\ndescription: d\n---\n\npaths: x\n",
      }),
    ).toEqual([
      "a.md: no `paths` in the frontmatter",
      "nested/b.md: no `paths` in the frontmatter",
    ]);
  });

  it("fails empty paths", () => {
    expect(
      problems({
        "a.md": "---\npaths:\n---\n",
        "b.md": "---\npaths: []\n---\n",
        "c.md": '---\npaths:\n  - ""\ndescription: d\n---\n',
      }),
    ).toHaveLength(3);
  });

  it("passes an exempted file without paths", () => {
    expect(problems({ "a.md": "# Rule\n" }, { "a.md": "reason" })).toEqual([]);
  });

  it("fails a stale exemption", () => {
    expect(
      problems({ "a.md": SCOPED }, { "a.md": "r", "gone.md": "r" }),
    ).toEqual([
      "a.md: has `paths`, remove it from the exemptions",
      "gone.md: exempted but there is no such file",
    ]);
  });
});
