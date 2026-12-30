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

const wholeFile = /leaves every component and hook in this file uncompiled/;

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
        name: "an opted-out component inside a factory named like a hook",
        filename,
        code: `const useMake = () => {
  const Save = () => {
    "use no memo";${saveWithFinally}
  };
  return Save;
};`,
      },
      {
        name: "a block disable comment in a file whose components all opted out",
        filename,
        code: `const Save = ({ x }) => {
  "use no memo";
  /* eslint-disable react-hooks/exhaustive-deps */
  return <b onClick={() => x}>{x}</b>;
};
const Other = ({ x }) => {
  "use no memo";
  return <b onClick={() => x}>{x}</b>;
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
        name: "a directive in a nested handler, which opts nothing out",
        filename,
        code: `const Save = () => {
  const save = async () => {
    "use no memo";
    try { await run(); } finally { done(); }
  };
  return <button onClick={save} />;
};`,
        errors: [skipped("Save", 4, 1)],
      },
      {
        name: "a directive in a factory, which does not reach the component",
        filename,
        code: `const make = () => {
  "use no memo";
  const Save = () => {${saveWithFinally}
  };
  return Save;
};`,
        errors: [skipped("Save", 5, 3)],
      },
      {
        name: "a block disable comment inside a function, which stops the whole file",
        filename,
        code: `const Before = ({ x }) => <b onClick={() => x}>{x}</b>;
// eslint-disable-next-line rule-to-test/bai/no-react-compiler-skip
const useRun = (fn, deps) => {
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(fn, deps);
};
const Other = ({ x }) => <b onClick={() => x}>{x}</b>;`,
        errors: [{ message: wholeFile, line: 4 }],
      },
      {
        name: "a block disable comment in an opted-out component, which stops another",
        filename,
        code: `const Save = ({ x }) => {
  "use no memo";
  /* eslint-disable react-hooks/exhaustive-deps */
  return <b onClick={() => x}>{x}</b>;
};
const Other = ({ x }) => <b onClick={() => x}>{x}</b>;`,
        errors: [{ message: wholeFile, line: 3 }],
      },
      {
        name: "a next-line disable comment, which stops only its own function",
        filename,
        code: `const useRun = (fn, deps) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fn, deps);
};
const Other = ({ x }) => <b onClick={() => x}>{x}</b>;`,
        errors: [skipped("useRun", 2, 1)],
      },
      {
        name: "a react-hooks disable comment outside every function",
        filename,
        code: `/* eslint-disable react-hooks/exhaustive-deps */
const Save = () => <button />;
const Other = () => <button />;`,
        errors: [{ message: wholeFile, line: 1 }],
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
