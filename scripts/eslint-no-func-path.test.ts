import { ESLint, RuleTester } from "eslint";
import { noFuncPathRule } from "eslint-config-bai";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const error = { messageId: "funcPath" };

new RuleTester().run("no-func-path", noFuncPathRule, {
  valid: [
    "fetch('/resources/theme.json')",
    "fetch('https://example.com/releases/latest')",
    "fetch('/api/v2/app-configs/public/get')",
    "const a = '/function/list'",
    "const a = `${endpoint}/functions/${id}`",
    "const a = 'func'",
    "const a = /\\/func\\//",
    "import x from './func/foo'",
    "export * from '../func'",
    "export { a } from './func/a'",
    "import('./func/foo')",
    "import(`./func/${name}`)",
  ],
  invalid: [
    { code: "fetch('/func/admin/gql')", errors: [error] },
    { code: "const a = endpoint + '/func'", errors: [error] },
    { code: "const a = '/func?token=1'", errors: [error] },
    { code: "const a = `${endpoint}/func/folders`", errors: [error] },
    { code: "const a = `${endpoint}/func${prefix}`", errors: [error] },
    { code: "const a = `/func/${name}`", errors: [error] },
  ],
});

describe("bai/no-func-path", () => {
  it.each([
    ["react", "src/components/WebUILink.tsx"],
    ["packages/backend.ai-ui", "src/components/BAICard.tsx"],
    ["packages/backend.ai-client", "src/client.ts"],
  ])("is an error in %s/%s", async (workspace, file) => {
    const eslint = new ESLint({ cwd: resolve(root, workspace) });
    const config = await eslint.calculateConfigForFile(file);
    expect(config.rules["bai/no-func-path"]).toEqual([2]);
  });
});
