import { RuleTester } from "eslint";
import { baiPlugin } from "eslint-config-bai";
import tseslint from "typescript-eslint";

const ruleTester = new RuleTester({
  // Defines the rule that the disable comment below names.
  plugins: {
    "react-hooks": { rules: { "exhaustive-deps": { create: () => ({}) } } },
  },
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const filename = "Example.tsx";
const skipped = (name: string, line: number, declaredAt = line) => ({
  message: new RegExp(`leaves \`${name}\` uncompiled.* Line ${line}: `),
  line: declaredAt,
});

const saveWithFinally = `
  const save = async () => {
    try { await run(); } finally { done(); }
  };
  return <button onClick={save} />;`;

ruleTester.run(
  "bai/no-react-compiler-skip",
  baiPlugin.rules["no-react-compiler-skip"],
  {
    valid: [
      {
        name: "a component the compiler handles",
        filename,
        code: `const Save = () => {
  const save = () => run().finally(() => done());
  return <button onClick={save} />;
};`,
      },
      {
        name: "a function that is neither a component nor a hook",
        filename,
        code: "const save = async () => { try { await run(); } finally { done(); } };",
      },
      {
        name: "an opted-out component",
        filename,
        code: `const Save = () => {
  "use no memo";${saveWithFinally}
};`,
      },
      {
        name: "an opted-out component inside a factory",
        filename,
        code: `const make = () => {
  const Save = () => {
    "use no memo";${saveWithFinally}
  };
  return Save;
};`,
      },
      {
        name: "an opted-out file",
        filename,
        code: `"use no memo";
const Save = () => {${saveWithFinally}
};`,
      },
    ],
    invalid: [
      {
        name: "each component inside a factory, under its own name",
        filename,
        code: `const make = () => {
  const Save = () => {${saveWithFinally}
  };
  const Other = () => {${saveWithFinally}
  };
  return [Save, Other];
};`,
        errors: [skipped("Save", 4, 2), skipped("Other", 10, 8)],
      },
      {
        name: "a react-hooks disable comment outside every function",
        filename,
        code: `/* eslint-disable react-hooks/exhaustive-deps */
const Save = () => <button />;`,
        errors: [{ message: /leaves every component and hook in this file/ }],
      },
      {
        name: "try/finally in an event handler",
        filename,
        code: `export const Save: React.FC = () => {${saveWithFinally}\n};`,
        errors: [skipped("Save", 3, 1)],
      },
      {
        name: "a function declaration, once for several reasons",
        filename,
        code: `export default function Save() {${saveWithFinally.replace(
          "done();",
          "done(); try { a(); } finally { b(); }",
        )}\n}`,
        errors: [skipped("Save", 3, 1)],
      },
      {
        name: "a component inside memo()",
        filename,
        code: `const Save = memo(() => {${saveWithFinally}\n});`,
        errors: [skipped("Save", 3, 1)],
      },
      {
        name: "a hook that reads a ref during render",
        filename,
        code: `const useLatest = (value) => {
  const ref = useRef(value);
  ref.current = value;
  return ref;
};`,
        errors: [skipped("useLatest", 3, 1)],
      },
      {
        name: "the reported line after multi-byte text",
        filename,
        code: `// ${"한글 😀 ".repeat(20)}
const Save = () => {${saveWithFinally}
};
const Other = () => <div />;`,
        errors: [skipped("Save", 4, 2)],
      },
    ],
  },
);
