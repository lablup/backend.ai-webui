import { ESLint } from "eslint";
import { reactRestrictedSyntax } from "eslint-config-bai";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A workspace block that sets `no-restricted-syntax` replaces the shared list
// instead of merging it, so each workspace must spread `reactRestrictedSyntax`.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const appliedSelectors = async (workspace: string, file: string) => {
  const eslint = new ESLint({ cwd: resolve(root, workspace) });
  const config = await eslint.calculateConfigForFile(file);
  const [, ...entries] = config.rules["no-restricted-syntax"];
  return entries.map((entry: { selector: string } | string) =>
    typeof entry === "string" ? entry : entry.selector,
  );
};

const sharedSelectors = reactRestrictedSyntax.map((entry) => entry.selector);

describe("shared no-restricted-syntax selectors", () => {
  it.each([
    ["react", "src/components/WebUILink.tsx"],
    ["react", "src/components/DashboardPanels/AgentStats.test.tsx"],
    ["packages/backend.ai-ui", "src/components/BAICard.tsx"],
  ])("reach %s/%s", async (workspace, file) => {
    expect(await appliedSelectors(workspace, file)).toEqual(
      expect.arrayContaining(sharedSelectors),
    );
  });
});
