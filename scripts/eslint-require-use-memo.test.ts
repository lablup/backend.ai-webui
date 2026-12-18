import { RuleTester } from "eslint";
import { baiPlugin } from "eslint-config-bai";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";

RuleTester.describe = describe;
RuleTester.it = it;
const requireUseMemo = baiPlugin.rules["require-use-memo"];

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const error = (name: string, kind: string) => ({
  messageId: "missing",
  data: { name, kind },
});

ruleTester.run("require-use-memo", requireUseMemo, {
  valid: [
    "const Foo = () => {\n  'use memo';\n  return <div />;\n};",
    "function Foo() {\n  'use no memo';\n  return <div />;\n}",
    "export const useBar = () => {\n  'use memo';\n  return useState(0);\n};",
    "const Foo = memo(forwardRef((props, ref) => {\n  'use memo';\n  return <div ref={ref} />;\n}));",
    // Not a component: PascalCase without JSX or a hook call.
    "const Config = () => ({ a: 1 });",
    // Not module-level: inner functions are compiled with their parent.
    "const Foo = () => {\n  'use memo';\n  const Inner = () => <span />;\n  return <Inner />;\n};",
    "const helper = () => <div />;",
    "const Foo = async () => <div />;",
    // A hook factory's argument is not the hook.
    "export const useStore = createUseStorageState(() => {\n  return getStorage();\n});",
  ],
  invalid: [
    {
      code: "const Foo = () => {\n  return <div />;\n};",
      errors: [error("Foo", "component")],
      output: "const Foo = () => {\n  'use memo';\n  return <div />;\n};",
    },
    {
      code: "export function Foo() {\n  const x = 1;\n  'use memo';\n  return <div>{x}</div>;\n}",
      errors: [error("Foo", "component")],
      output:
        "export function Foo() {\n  'use memo';\n  const x = 1;\n  'use memo';\n  return <div>{x}</div>;\n}",
    },
    {
      code: "export const useBar = () => useAtomValue(barAtom);",
      errors: [error("useBar", "hook")],
      output:
        "export const useBar = () => {\n'use memo';\nreturn useAtomValue(barAtom);\n};",
    },
    {
      code: "const Foo = () => (\n  <div />\n);",
      errors: [error("Foo", "component")],
      output: "const Foo = () => {\n'use memo';\nreturn (\n  <div />\n);\n};",
    },
    {
      code: "const Foo = forwardRef<HTMLDivElement, Props>((props, ref) => {\n  return <div ref={ref} />;\n});",
      errors: [error("Foo", "component")],
      output:
        "const Foo = forwardRef<HTMLDivElement, Props>((props, ref) => {\n  'use memo';\n  return <div ref={ref} />;\n});",
    },
    {
      code: "export default function Page() {\n  const [a] = React.useState(0);\n  return a;\n}",
      errors: [error("Page", "component")],
      output:
        "export default function Page() {\n  'use memo';\n  const [a] = React.useState(0);\n  return a;\n}",
    },
    {
      code: "export const useNothing = () => {};",
      errors: [error("useNothing", "hook")],
      output: "export const useNothing = () => {\n'use memo';};",
    },
    {
      code: "const Foo = () => {\n  // @ts-expect-error legacy prop\n  const x = useThing(1);\n  return x;\n};",
      errors: [error("Foo", "component")],
      output:
        "const Foo = () => {\n  'use memo';\n  // @ts-expect-error legacy prop\n  const x = useThing(1);\n  return x;\n};",
    },
    {
      code: "const Foo = ({ p }) => {\n  const v = use(p);\n  return v;\n};",
      errors: [error("Foo", "component")],
      output:
        "const Foo = ({ p }) => {\n  'use memo';\n  const v = use(p);\n  return v;\n};",
    },
  ],
});
