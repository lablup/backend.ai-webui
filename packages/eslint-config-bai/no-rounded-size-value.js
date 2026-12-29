import { baiPlugin } from "./plugin.js";

// `convertToBinaryUnit(...).value` is rounded to two decimals: writing it to a form
// or a request changes the stored size (ADR 0072).
const CONVERTER = "convertToBinaryUnit";

const findVariable = (scope, name) => {
  for (let s = scope; s; s = s.upper) {
    const variable = s.set.get(name);
    if (variable) return variable;
  }
  return null;
};

const propertyName = (key, computed) =>
  key.type === "Identifier" && !computed ? key.name : key.value;

export const noRoundedSizeValueRule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      roundedValue:
        "`value` of convertToBinaryUnit is rounded to two decimals. Show `displayValue`; fill and send forms with react/src/helper/resourceSlotFormValues (ADR 0072).",
    },
  },
  create(context) {
    const { sourceCode } = context;

    const isConverter = (callee) => {
      if (callee.type === "MemberExpression") {
        return propertyName(callee.property, callee.computed) === CONVERTER;
      }
      if (callee.type !== "Identifier") return false;
      const def = findVariable(sourceCode.getScope(callee), callee.name)
        ?.defs[0];
      if (!def) return callee.name === CONVERTER;
      return (
        def.type === "ImportBinding" && def.node.imported?.name === CONVERTER
      );
    };

    // Whether an expression can be a result of the converter.
    const isResult = (node, seen = new Set()) => {
      switch (node?.type) {
        case "CallExpression":
          return isConverter(node.callee);
        case "ChainExpression":
        case "TSNonNullExpression":
        case "TSAsExpression":
        case "TSSatisfiesExpression":
        case "TSTypeAssertion":
          return isResult(node.expression, seen);
        case "LogicalExpression":
          return isResult(node.left, seen) || isResult(node.right, seen);
        case "ConditionalExpression":
          return (
            isResult(node.consequent, seen) || isResult(node.alternate, seen)
          );
        case "AssignmentExpression":
          return isResult(node.right, seen);
        case "Identifier": {
          const variable = findVariable(sourceCode.getScope(node), node.name);
          if (!variable || seen.has(variable)) return false;
          seen.add(variable);
          return variable.references.some(
            (ref) =>
              // Only a whole assignment: a destructured part is not the result.
              ref.writeExpr &&
              (ref.identifier.parent.type === "VariableDeclarator" ||
                ref.identifier.parent.type === "AssignmentExpression") &&
              isResult(ref.writeExpr, seen),
          );
        }
        default:
          return false;
      }
    };

    const checkPattern = (pattern, source) => {
      if (pattern?.type === "AssignmentPattern") {
        checkPattern(pattern.left, pattern.right);
      }
      if (pattern?.type !== "ObjectPattern" || !isResult(source)) return;
      for (const property of pattern.properties) {
        if (
          property.type === "Property" &&
          propertyName(property.key, property.computed) === "value"
        ) {
          context.report({ node: property, messageId: "roundedValue" });
        }
      }
    };

    return {
      MemberExpression: (node) => {
        if (
          propertyName(node.property, node.computed) === "value" &&
          isResult(node.object)
        ) {
          context.report({ node: node.property, messageId: "roundedValue" });
        }
      },
      VariableDeclarator: (node) => checkPattern(node.id, node.init),
      AssignmentExpression: (node) => checkPattern(node.left, node.right),
      AssignmentPattern: (node) => checkPattern(node.left, node.right),
    };
  },
};

baiPlugin.rules["no-rounded-size-value"] = noRoundedSizeValueRule;

export const noRoundedSizeValue = {
  files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
  ignores: [
    "src/astryx-theme/built/**",
    "**/*.test.*",
    "**/__test__/**",
    "**/__tests__/**",
    "**/*.stories.*",
  ],
  plugins: { bai: baiPlugin },
  rules: { "bai/no-rounded-size-value": "error" },
};
