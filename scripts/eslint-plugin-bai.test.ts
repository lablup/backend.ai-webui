import { RuleTester } from "eslint";
import { baiPlugin } from "eslint-config-bai";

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
