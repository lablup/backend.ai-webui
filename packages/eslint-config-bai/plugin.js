// Custom rules of this repository. A restriction that needs a suppressions baseline
// gets its own rule id here instead of a `no-restricted-syntax` entry (ADR 0054).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const isFunction = (node) =>
  node?.type === "ArrowFunctionExpression" ||
  node?.type === "FunctionExpression" ||
  node?.type === "FunctionDeclaration";

const isComponentName = (name) => /^[A-Z](?![A-Z0-9_]*$)/.test(name ?? "");
const isRenderName = (name) => /^render([A-Z0-9_]|$)/.test(name ?? "");

const wrappers = new Set(["memo", "forwardRef", "useCallback"]);
const isWrapperCall = (call, arg) => {
  if (call?.type !== "CallExpression" || call.arguments[0] !== arg)
    return false;
  const callee = call.callee;
  const name =
    callee.type === "Identifier"
      ? callee.name
      : callee.type === "MemberExpression" && !callee.computed
        ? callee.property.name
        : undefined;
  return wrappers.has(name);
};

const tsWrappers = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
  "TSTypeAssertion",
]);

// The name a function is bound to: `function Foo`, `const Foo = () =>`,
// `const Foo = memo(() =>)` / `useCallback(() =>)`, `(() => {}) as FC`, or the
// function expression's own name (`forwardRef(function Foo() {})`).
const boundName = (fn) => {
  if (fn.type === "FunctionDeclaration") return fn.id?.name;
  let node = fn;
  while (
    isWrapperCall(node.parent, node) ||
    tsWrappers.has(node.parent?.type)
  ) {
    node = node.parent;
  }
  const parent = node.parent;
  if (
    parent?.type === "VariableDeclarator" &&
    parent.init === node &&
    parent.id.type === "Identifier"
  ) {
    return parent.id.name;
  }
  return isWrapperCall(fn.parent, fn) ? fn.id?.name : undefined;
};

const noNestedComponent = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow components and renderX() functions defined inside a component body.",
    },
    messages: {
      component:
        "`{{name}}` is defined inside the component `{{outer}}`, so a component of that name remounts on every render. Write the JSX where it renders, or move it out as a real component with its own props (.claude/rules/extracting-functions-and-hooks.md, rule 6).",
      render:
        "`{{name}}` is a render function inside the component `{{outer}}`. Write the JSX where it renders, or make a real component with its own props (.claude/rules/extracting-functions-and-hooks.md, rule 6).",
    },
    schema: [],
  },
  create(context) {
    const check = (fn) => {
      const name = boundName(fn);
      const kind = isRenderName(name)
        ? "render"
        : isComponentName(name)
          ? "component"
          : null;
      if (!kind) return;
      for (let node = fn.parent; node; node = node.parent) {
        if (!isFunction(node)) continue;
        const outer = boundName(node);
        if (isComponentName(outer)) {
          context.report({ node: fn, messageId: kind, data: { name, outer } });
          return;
        }
      }
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
};

export const baiPlugin = {
  // ESLint's cache keys on the plugin's name and version: hash this file so a rule change re-lints.
  meta: {
    name: "eslint-plugin-bai",
    version: createHash("sha256")
      .update(readFileSync(new URL(import.meta.url)))
      .digest("hex")
      .slice(0, 12),
  },
  rules: {
    "no-nested-component": noNestedComponent,
  },
};

export default baiPlugin;
