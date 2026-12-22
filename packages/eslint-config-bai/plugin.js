// Local rules for react/ and backend.ai-ui, registered as the `bai` plugin.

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
            context.report({
              node: spec,
              messageId: "useNamespace",
              data: { name: "sumBy" },
            });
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
        context.report({
          node,
          messageId: "useNamespace",
          data: { name: "sumBy" },
        });
      },
    };
  },
};

export const baiPlugin = {
  meta: { name: "eslint-plugin-bai" },
  rules: { "lodash-namespace-import": lodashNamespaceImport },
};
