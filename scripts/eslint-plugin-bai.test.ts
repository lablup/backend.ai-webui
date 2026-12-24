import { RuleTester } from "eslint";
import { baiPlugin } from "eslint-config-bai";
import tseslint from "typescript-eslint";

const rule = baiPlugin.rules["no-manual-memoization"];
const ruleTester = new RuleTester({
  languageOptions: { ecmaVersion: "latest", sourceType: "module" },
});

const banned = (name: string, count = 1) =>
  Array.from({ length: count }, () => ({
    messageId: "banned",
    data: { name },
  }));
const reexport = (name: string) => ({ messageId: "reexport", data: { name } });

ruleTester.run("bai/no-manual-memoization", rule, {
  valid: [
    'import { useState } from "react"; useState(0);',
    'import { useMemo } from "./local"; useMemo();',
    'import React from "react"; React.useState(0);',
    "const key = 'useMemo'; React[key]();",
    'const { useState } = require("react"); useState(0);',
    'const R = require("./react"); R.useMemo();',
    'const { useMemo } = await import("./local"); useMemo();',
    'import("react").then(({ useState }) => useState(0));',
    'import("./local").then(({ useMemo }) => useMemo());',
    'import React from "react"; export const version = React.version;',
    "const R = {}; export { R };",
  ],
  invalid: [
    {
      code: 'import { useMemo, useCallback as cb } from "react"; useMemo(); cb();',
      errors: [...banned("useMemo"), ...banned("useCallback")],
    },
    {
      code: 'import { default as R } from "react"; R.useMemo();',
      errors: banned("React.useMemo"),
    },
    {
      code: 'import * as R from "react"; R.useCallback(); R["useMemo"]();',
      errors: [...banned("React.useCallback"), ...banned("React.useMemo")],
    },
    {
      code: "React[`useMemo`]();",
      errors: banned("React.useMemo"),
    },
    {
      code: 'const { useMemo, "useCallback": cb, [`useMemo`]: m2 = null } = React; useMemo(); cb(); m2();',
      errors: [
        ...banned("useMemo"),
        ...banned("useCallback"),
        ...banned("useMemo"),
      ],
    },
    {
      code: "export const { useMemo } = React;",
      errors: [reexport("useMemo")],
    },
    {
      code: 'export { useMemo, default } from "react"; export * from "react";',
      errors: [reexport("useMemo"), reexport("default"), reexport("*")],
    },
    {
      code: 'const { useMemo } = require("react"); useMemo();',
      errors: banned("useMemo"),
    },
    {
      code: 'const R = require("react"); R.useCallback(); require("react").useMemo();',
      errors: [...banned("React.useCallback"), ...banned("React.useMemo")],
    },
    {
      code: 'const { useCallback } = await import("react"); useCallback();',
      errors: banned("useCallback"),
    },
    {
      code: 'const R = await import("react"); R.useMemo(); (await import("react")).useCallback();',
      errors: [...banned("React.useMemo"), ...banned("React.useCallback")],
    },
    {
      code: 'const { default: R } = await import("react"); R.useMemo(); (await import("react")).default.useCallback();',
      errors: [...banned("React.useMemo"), ...banned("React.useCallback")],
    },
    {
      code: 'import React from "react"; export const R = React; export { React }; export default React;',
      errors: [
        reexport("the React namespace"),
        reexport("the React namespace"),
        reexport("the React namespace"),
      ],
    },
    {
      code: 'import React from "react"; let R; R = React; R.useMemo();',
      errors: banned("React.useMemo"),
    },
    {
      code: 'import("react").then(({ useMemo }) => useMemo()); import("react").then((R) => R.useCallback());',
      errors: [...banned("useMemo"), ...banned("React.useCallback")],
    },
  ],
});

const nested = (
  messageId: "component" | "render",
  name: string,
  outer: string,
) => ({ messageId, data: { name, outer } });
const jsxTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

jsxTester.run(
  "bai/no-nested-component",
  baiPlugin.rules["no-nested-component"],
  {
    valid: [
      "const Foo = () => { const columns = [{ render: () => <a/> }]; return columns; };",
      "const createIcon = () => { const Icon = () => <a/>; return Icon; };",
      "const Foo = () => { const Rows = _.map(items, () => <a/>); return Rows; };",
      "const renderRow = () => <a/>; const Foo = () => renderRow();",
      "const Foo = () => { const MAX_ROWS = 3; const rendered = () => 1; return MAX_ROWS; };",
      "const Page = () => { useEffect(function SyncFilters() {}, []); };",
      "const useFoo = () => { const renderRow = () => <a/>; return renderRow; };",
    ],
    invalid: [
      {
        code: "const Foo = () => { const renderRow = () => <a/>; return renderRow(); };",
        errors: [nested("render", "renderRow", "Foo")],
      },
      {
        code: "const Foo = () => { const render = () => <a/>; return render(); };",
        errors: [nested("render", "render", "Foo")],
      },
      {
        code: "function BAIFoo() { function Row() { return <a/>; } return <Row/>; }",
        errors: [nested("component", "Row", "BAIFoo")],
      },
      {
        code: "const Foo = memo(() => { const renderRow = useCallback(() => <a/>, []); return renderRow(); });",
        errors: [nested("render", "renderRow", "Foo")],
      },
      {
        code: "const Foo = React.forwardRef(() => { const Row = React.memo(() => <a/>); return <Row/>; });",
        errors: [nested("component", "Row", "Foo")],
      },
      {
        code: "export default forwardRef(function Foo() { const renderRow = () => <a/>; return renderRow(); });",
        errors: [nested("render", "renderRow", "Foo")],
      },
      {
        code: "const Foo = () => items.map(() => { const Row = () => <a/>; return <Row/>; });",
        errors: [nested("component", "Row", "Foo")],
      },
    ],
  },
);

new RuleTester({ languageOptions: { parser: tseslint.parser } }).run(
  "bai/no-nested-component (TypeScript casts)",
  baiPlugin.rules["no-nested-component"],
  {
    valid: [
      "const make = () => { const Row = (() => null) as FC; return Row; };",
    ],
    invalid: [
      "(() => null) as FC",
      "(() => null) satisfies FC",
      "(() => null)!",
      "<FC>(() => null)",
    ].map((row) => ({
      code: `const Foo = (() => { const Row = ${row}; return Row; }) as FC;`,
      errors: [nested("component", "Row", "Foo")],
    })),
  },
);
