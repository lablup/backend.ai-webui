import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Project rules with ids of their own, so a rule can carry a suppressions baseline (ADR 0054).
const memoHooks = new Set(["useMemo", "useCallback"]);

// The static name of a key: `a`, `"a"` or `` `a` `` (a computed `[a]` is a variable, not a name).
const keyName = (node, computed = false) => {
  if (node.type === "Identifier") return computed ? undefined : node.name;
  if (node.type === "Literal" && typeof node.value === "string") {
    return node.value;
  }
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0].value.cooked;
  }
  return undefined;
};

const isReactSource = (node) =>
  node?.type === "Literal" && node.value === "react";

// `require("react")`, `import("react")` or `await import("react")`.
const isReactModule = (node) => {
  const expression = node?.type === "AwaitExpression" ? node.argument : node;
  if (expression?.type === "ImportExpression") {
    return isReactSource(expression.source);
  }
  return (
    expression?.type === "CallExpression" &&
    expression.callee.type === "Identifier" &&
    expression.callee.name === "require" &&
    expression.arguments.length === 1 &&
    isReactSource(expression.arguments[0])
  );
};

const noManualMemoization = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow useMemo and useCallback from react; the React Compiler ('use memo') memoizes.",
    },
    schema: [],
    messages: {
      banned:
        "Do not use {{name}}: add 'use memo' to the component or hook body and write a plain value or function (.claude/rules/react-compiler-memoization.md).",
      reexport:
        "Do not re-export {{name}} from react; it would let other modules import it past this rule.",
    },
  },
  create(context) {
    const { sourceCode } = context;
    const reportReferences = (declarator, name) => {
      for (const variable of sourceCode.getDeclaredVariables(declarator)) {
        for (const reference of variable.references) {
          if (reference.init) continue;
          context.report({
            node: reference.identifier,
            messageId: "banned",
            data: { name },
          });
        }
      }
    };
    const reactNamespaces = new Set(["React"]);
    const isReactNamespace = (node) =>
      (node?.type === "Identifier" && reactNamespaces.has(node.name)) ||
      isReactModule(node) ||
      (node?.type === "MemberExpression" &&
        keyName(node.property, node.computed) === "default" &&
        isReactNamespace(node.object));
    const reportNamespaceExport = (node) =>
      context.report({
        node,
        messageId: "reexport",
        data: { name: "the React namespace" },
      });
    // The pattern a React namespace is bound to: `R`, or `{ useMemo, default: R }`.
    const bindNamespace = (pattern, owner, isExported) => {
      if (pattern.type === "Identifier") {
        reactNamespaces.add(pattern.name);
        if (isExported) reportNamespaceExport(pattern);
        return;
      }
      if (pattern.type !== "ObjectPattern") return;
      for (const property of pattern.properties) {
        if (property.type !== "Property") continue;
        const target =
          property.value.type === "AssignmentPattern"
            ? property.value.left
            : property.value;
        if (target.type !== "Identifier") continue;
        const name = keyName(property.key, property.computed);
        if (name === "default") reactNamespaces.add(target.name);
        if (!memoHooks.has(name)) continue;
        if (isExported) {
          context.report({
            node: property,
            messageId: "reexport",
            data: { name },
          });
        }
        const variable = sourceCode
          .getDeclaredVariables(owner)
          .find((v) => v.name === target.name);
        for (const reference of variable?.references ?? []) {
          if (reference.init) continue;
          context.report({
            node: reference.identifier,
            messageId: "banned",
            data: { name },
          });
        }
      }
    };
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") return;
        for (const specifier of node.specifiers) {
          if (
            specifier.type !== "ImportSpecifier" ||
            keyName(specifier.imported) === "default"
          ) {
            reactNamespaces.add(specifier.local.name);
            continue;
          }
          const name = keyName(specifier.imported);
          if (memoHooks.has(name)) reportReferences(specifier, name);
        }
      },
      "ExportNamedDeclaration, ExportAllDeclaration"(node) {
        // `export { React };`
        if (!node.source) {
          for (const specifier of node.specifiers ?? []) {
            if (isReactNamespace(specifier.local)) {
              reportNamespaceExport(specifier);
            }
          }
          return;
        }
        if (node.source.value !== "react") return;
        const names =
          node.type === "ExportAllDeclaration"
            ? ["*"]
            : node.specifiers
                .map((specifier) => keyName(specifier.local))
                .filter((name) => memoHooks.has(name) || name === "default");
        for (const name of names) {
          context.report({ node, messageId: "reexport", data: { name } });
        }
      },
      ExportDefaultDeclaration(node) {
        if (isReactNamespace(node.declaration)) reportNamespaceExport(node);
      },
      // `R = React;`
      AssignmentExpression(node) {
        if (node.left.type === "Identifier" && isReactNamespace(node.right)) {
          reactNamespaces.add(node.left.name);
        }
      },
      // `const { useMemo } = React;`, `const R = require("react");`
      VariableDeclarator(node) {
        if (!isReactNamespace(node.init)) return;
        bindNamespace(
          node.id,
          node,
          node.parent.parent?.type === "ExportNamedDeclaration",
        );
      },
      // `import("react").then(({ useMemo }) => …)`
      CallExpression(node) {
        const { callee } = node;
        if (
          callee.type !== "MemberExpression" ||
          keyName(callee.property, callee.computed) !== "then" ||
          !isReactModule(callee.object)
        ) {
          return;
        }
        const [callback] = node.arguments;
        const [param] = callback?.params ?? [];
        if (param) bindNamespace(param, callback, false);
      },
      MemberExpression(node) {
        if (!isReactNamespace(node.object)) return;
        const name = keyName(node.property, node.computed);
        if (!memoHooks.has(name)) return;
        context.report({
          node: node.property,
          messageId: "banned",
          data: { name: `React.${name}` },
        });
      },
    };
  },
};

// lodash-es is imported as `import * as _ from 'lodash-es'` (ADR 0059).
// no-restricted-imports cannot express this: any import-name option it takes
// also reports the namespace import.
const lodashNamespaceImport = {
  meta: {
    type: "problem",
    docs: {
      description: "Import lodash-es as a namespace bound to `_`",
    },
    schema: [],
    messages: {
      useNamespace:
        "Import lodash-es as a namespace and call `_.{{name}}`: import * as _ from 'lodash-es'.",
      useNamespaceForm:
        "Import lodash-es as a namespace: import * as _ from 'lodash-es'.",
      bindToUnderscore:
        "Bind the lodash-es namespace to `_`: import * as _ from 'lodash-es'.",
    },
  },
  create(context) {
    const isLodashEs = (node) => node.source?.value === "lodash-es";
    return {
      ImportDeclaration(node) {
        if (!isLodashEs(node) || node.importKind === "type") return;
        for (const spec of node.specifiers) {
          if (spec.type === "ImportNamespaceSpecifier") {
            if (spec.local.name !== "_")
              context.report({ node: spec, messageId: "bindToUnderscore" });
          } else if (spec.type === "ImportDefaultSpecifier") {
            context.report({ node: spec, messageId: "useNamespaceForm" });
          } else if (spec.importKind !== "type") {
            context.report({
              node: spec,
              messageId: "useNamespace",
              data: { name: spec.imported.name ?? spec.imported.value },
            });
          }
        }
      },
      ExportNamedDeclaration(node) {
        if (!isLodashEs(node) || node.exportKind === "type") return;
        for (const spec of node.specifiers) {
          if (spec.exportKind === "type") continue;
          context.report({
            node: spec,
            messageId: "useNamespace",
            data: { name: spec.local.name ?? spec.local.value },
          });
        }
      },
      ExportAllDeclaration(node) {
        if (!isLodashEs(node) || node.exportKind === "type") return;
        context.report({ node, messageId: "useNamespaceForm" });
      },
    };
  },
};

// Rule 6 of .claude/rules/extracting-functions-and-hooks.md (ADR 0062).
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
  meta: {
    name: "eslint-plugin-bai",
    // ESLint's cache keys a plugin by name@version, so the version follows this file's content.
    version: createHash("sha256")
      .update(readFileSync(new URL(import.meta.url)))
      .digest("hex")
      .slice(0, 12),
  },
  rules: {
    "lodash-namespace-import": lodashNamespaceImport,
    "no-manual-memoization": noManualMemoization,
    "no-nested-component": noNestedComponent,
  },
};

export default baiPlugin;
