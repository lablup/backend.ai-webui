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
      node?.type === "Identifier" && reactNamespaces.has(node.name);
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
        if (node.source?.value !== "react") return;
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
      // `const { useMemo } = React;`
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern" || !isReactNamespace(node.init)) {
          return;
        }
        const isExported =
          node.parent.parent?.type === "ExportNamedDeclaration";
        for (const property of node.id.properties) {
          if (property.type !== "Property") continue;
          const target =
            property.value.type === "AssignmentPattern"
              ? property.value.left
              : property.value;
          if (target.type !== "Identifier") continue;
          const name = keyName(property.key, property.computed);
          if (!memoHooks.has(name)) continue;
          if (isExported) {
            context.report({
              node: property,
              messageId: "reexport",
              data: { name },
            });
          }
          const variable = sourceCode
            .getDeclaredVariables(node)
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
    "no-manual-memoization": noManualMemoization,
  },
};

export default baiPlugin;
