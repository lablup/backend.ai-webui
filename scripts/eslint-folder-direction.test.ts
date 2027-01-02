import { ESLint, Linter, RuleTester } from "eslint";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tseslint from "typescript-eslint";
import { expect, test } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// The rule and the layer tables the two packages lint with.
const lintedWith = async (workspace: string) => {
  const eslint = new ESLint({ cwd: resolve(root, workspace) });
  const config = await eslint.calculateConfigForFile("src/hooks/x.ts");
  const [severity, options] = config.rules["devflow/folder-direction"];
  if (severity !== 2) throw new Error(`not an error in ${workspace}`);
  const rule = config.plugins.devflow.rules["folder-direction"];
  return { rule, options };
};

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser },
});

const casesOf = async (workspace: string) => {
  const { rule, options } = await lintedWith(workspace);
  const at = (file: string, code: string) => ({
    code,
    filename: resolve(root, workspace, "src", file),
    options: [options],
  });
  const fails = (file: string, code: string, ...messageIds: string[]) => ({
    ...at(file, code),
    errors: messageIds.map((messageId) => ({ messageId })),
  });
  return { rule, at, fails };
};

const react = await casesOf("react");

test("a message gives the address of ADR 0073", () => {
  const linter = new Linter();
  const { code, filename, options } = react.at(
    "helper/a.ts",
    "import x from '../components/A'",
  );
  const [{ message }] = linter.verify(
    code,
    {
      files: ["**/*.ts"],
      languageOptions: { parser: tseslint.parser },
      plugins: { devflow: { rules: { "folder-direction": react.rule } } },
      rules: { "devflow/folder-direction": ["error", ...options] },
    },
    { filename },
  );
  expect(message).toContain("docs/adr/0073-folder-dependency-direction.md");
});

ruleTester.run("folder-direction in react", react.rule, {
  valid: [
    react.at("components/A.tsx", "import x from '../hooks/useX'"),
    react.at("components/A.tsx", "import x from './B'"),
    react.at("hooks/useX.ts", "import x from '../types/x'"),
    react.at("helper/a.ts", "import x from 'backend.ai-ui'"),
    react.at("helper/a.ts", "import x from '../../../resources/theme.json'"),
    react.at("helper/a.ts", "import x from '../components/A.css'"),
    // Page entry files (ADR 0024).
    react.at("helper/a.ts", "import x from '../pages/FooPage/FooPage'"),
    react.at("hooks/useX.ts", "import x from 'src/pages/FooPage/FooPage.tsx'"),
    react.at("components/A.tsx", "import('../pages/FooPage/FooPage')"),
    // Entry files may import every layer.
    react.at(
      "components/DefaultProviders.tsx",
      "import x from '../pages/FooPage/components/A'",
    ),
    react.at("routes.tsx", "import x from './components/DefaultProviders'"),
    // Excluded files, as importer and as target.
    react.at("helper/a.test.ts", "import x from '../components/A'"),
    react.at("hooks/useX.stories.tsx", "import x from '../components/A'"),
    react.at("helper/a.doc.ts", "import x from '../components/A'"),
    react.at("setupTests.ts", "import x from './components/A'"),
    react.at("helper/__tests__/a.ts", "import x from '../../components/A'"),
    react.at("helper/a.ts", "import x from '../__test__/x'"),
    // The order inside one page folder.
    react.at("pages/FooPage/FooPage.tsx", "import x from './components/A'"),
    react.at("pages/FooPage/components/A.tsx", "import x from '../hooks/useX'"),
    react.at("pages/FooPage/hooks/useX.ts", "import x from '../helper/a'"),
    react.at("pages/FooPage/components/A.tsx", "import x from '../FooPage'"),
    react.at(
      "pages/FooPage/helper/a.ts",
      "import x from '../../BarPage/components/A'",
    ),
    // `require` that is not a literal names no file.
    react.at("helper/a.ts", "require(name)"),
  ],
  invalid: [
    react.fails("helper/a.ts", "import x from '../components/A'", "upward"),
    react.fails(
      "helper/a.ts",
      "import type x from '../components/A'",
      "upward",
    ),
    react.fails("helper/a.ts", "import('../components/A')", "upward"),
    react.fails("helper/a.ts", "import(`src/components/A`)", "upward"),
    react.fails(
      "helper/a.ts",
      "type A = import('../components/A').A",
      "upward",
    ),
    react.fails("helper/a.ts", "export * from '../hooks/useX'", "upward"),
    react.fails("helper/a.ts", "export { x } from '../hooks'", "upward"),
    react.fails("helper/a.ts", "require('../components/A')", "upward"),
    react.fails("lib/a.ts", "import x from '../hooks/useX'", "upward"),
    react.fails("types/a.ts", "import x from '../helper/a'", "upward"),
    // A base file has no page entry exception.
    react.fails(
      "types/a.ts",
      "import x from '../pages/FooPage/FooPage'",
      "upward",
    ),
    react.fails(
      "components/A.tsx",
      "import x from '../pages/FooPage/components/B'",
      "upward",
    ),
    react.fails(
      "components/A.tsx",
      "import x from './DefaultProviders'",
      "upward",
    ),
    react.fails("components/A.tsx", "import x from '../preload'", "upward"),
    react.fails("components/A.tsx", "import x from '..'", "upward"),
    react.fails(
      "pages/FooPage/helper/a.ts",
      "import x from '../hooks/useX'",
      "folderOrder",
    ),
    react.fails(
      "pages/FooPage/hooks/useX.ts",
      "import x from '../components/A'",
      "folderOrder",
    ),
    // Paths the table does not list.
    react.fails("helper/a.ts", "import x from '../newfolder/a'", "unknownPath"),
    react.fails("newfile.ts", "export const a = 1", "unknownPath"),
  ],
});

const bui = await casesOf("packages/backend.ai-ui");

ruleTester.run("folder-direction in backend.ai-ui", bui.rule, {
  valid: [
    bui.at("index.ts", "export * from './components'"),
    bui.at("index.ts", "export * from './tests'"),
    bui.at("components/A.tsx", "import x from '.'"),
    bui.at("components/A.tsx", "import x from './index'"),
    bui.at("components/fragments/A.tsx", "import x from '..'"),
    bui.at("components/A.tsx", "import x from '../app-shim'"),
    bui.at("components/A.tsx", "import x from './__generated__/A.graphql'"),
    bui.at("hooks/useX.ts", "import x from 'backend.ai-ui/theme'"),
    bui.at("components/A.stories.tsx", "import x from '../index'"),
    bui.at("tests/a.ts", "import x from '../index'"),
    bui.at("astryx-docs/a.ts", "import x from '../components/A'"),
  ],
  invalid: [
    bui.fails("components/A.tsx", "import x from '../index'", "packageEntry"),
    bui.fails("components/A.tsx", "import x from '..'", "packageEntry"),
    bui.fails(
      "components/Table/A.tsx",
      "import type x from '../../index.ts'",
      "packageEntry",
    ),
    bui.fails(
      "components/A.tsx",
      "import x from 'backend.ai-ui'",
      "packageEntry",
    ),
    bui.fails(
      "helper/a.ts",
      "import x from 'backend.ai-ui/dist/components/A'",
      "upward",
    ),
    bui.fails("app-shim/a.tsx", "import x from '../components/A'", "upward"),
    bui.fails("hooks/useX.ts", "import x from '../app-shim'", "upward"),
    bui.fails("locale/a.ts", "import x from '../helper/a'", "upward"),
    bui.fails("components/A.tsx", "import x from '../new/a'", "unknownPath"),
  ],
});
