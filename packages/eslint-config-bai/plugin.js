// Project rules with ids of their own, so a rule can carry a suppressions baseline (ADR 0054).
const memoHooks = new Set(["useMemo", "useCallback"]);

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
    },
  },
  create(context) {
    const { sourceCode } = context;
    const reportReferences = (specifier, name) => {
      for (const variable of sourceCode.getDeclaredVariables(specifier)) {
        for (const reference of variable.references) {
          context.report({
            node: reference.identifier,
            messageId: "banned",
            data: { name },
          });
        }
      }
    };
    const reactNamespaces = new Set();
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") return;
        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportSpecifier" &&
            memoHooks.has(specifier.imported.name ?? specifier.imported.value)
          ) {
            reportReferences(
              specifier,
              specifier.imported.name ?? specifier.imported.value,
            );
          } else if (specifier.type !== "ImportSpecifier") {
            reactNamespaces.add(specifier.local.name);
          }
        }
      },
      MemberExpression(node) {
        if (
          !node.computed &&
          node.object.type === "Identifier" &&
          (reactNamespaces.has(node.object.name) ||
            node.object.name === "React") &&
          node.property.type === "Identifier" &&
          memoHooks.has(node.property.name)
        ) {
          context.report({
            node: node.property,
            messageId: "banned",
            data: { name: `React.${node.property.name}` },
          });
        }
      },
    };
  },
};

export const baiPlugin = {
  meta: { name: "eslint-plugin-bai" },
  rules: {
    "no-manual-memoization": noManualMemoization,
  },
};

export default baiPlugin;
