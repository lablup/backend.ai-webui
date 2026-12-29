import { baiPlugin } from "./plugin.js";

// A mutation's `onError` gets Relay's own sentence as `message`, not the
// server's reason (ADR 0076).
const findVariable = (scope, name) => {
  for (let s = scope; s; s = s.upper) {
    const variable = s.set.get(name);
    if (variable) return variable;
  }
  return null;
};

const propertyName = (key, computed) =>
  key.type === "Identifier" && !computed ? key.name : key.value;

const unwrap = (node) => {
  switch (node?.type) {
    case "ChainExpression":
    case "TSNonNullExpression":
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSTypeAssertion":
      return unwrap(node.expression);
    default:
      return node;
  }
};

const isOnErrorValue = (node) =>
  node.parent.type === "Property" &&
  node.parent.value === node &&
  propertyName(node.parent.key, node.parent.computed) === "onError";

const messageBinding = (pattern) => {
  const property = pattern.properties.find(
    (p) =>
      p.type === "Property" && propertyName(p.key, p.computed) === "message",
  );
  const value = property?.value;
  return value?.type === "AssignmentPattern" ? value.left : value;
};

export const noRawOnErrorMessageRule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      rawMessage:
        "`message` of an `onError` argument is Relay's sentence, not the server's reason. Show `getErrorMessage(error)` of backend.ai-ui's `useErrorMessageResolver` (ADR 0076).",
    },
  },
  create(context) {
    const { sourceCode } = context;

    const variableOf = (node) =>
      findVariable(sourceCode.getScope(node), node.name);

    // Written on an `onError` property, or named there (`onError: handleError`).
    const isOnErrorFunction = (node) => {
      if (isOnErrorValue(node)) return true;
      const declaration =
        node.type === "FunctionDeclaration"
          ? node
          : node.parent.type === "VariableDeclarator" &&
              node.parent.init === node
            ? node.parent
            : null;
      if (!declaration?.id) return false;
      const variable = sourceCode
        .getDeclaredVariables(declaration)
        .find((v) => v.name === declaration.id.name);
      return !!variable?.references.some((ref) =>
        isOnErrorValue(ref.identifier),
      );
    };

    const onErrorParameter = (definition) => {
      if (
        definition?.type !== "Parameter" ||
        !isOnErrorFunction(definition.node)
      ) {
        return null;
      }
      const [first] = definition.node.params;
      return first?.type === "AssignmentPattern" ? first.left : first;
    };

    // Whether a node names the first parameter of an `onError` function.
    const isError = (node) => {
      const target = unwrap(node);
      if (target?.type !== "Identifier") return false;
      const definition = variableOf(target)?.defs[0];
      const parameter = onErrorParameter(definition);
      return parameter?.type === "Identifier" && parameter === definition.name;
    };

    // Whether a variable holds that parameter's `message`.
    const holdsMessage = (variable, seen) => {
      const definition = variable?.defs[0];
      if (!definition || seen.has(variable)) return false;
      seen.add(variable);
      const { name, node } = definition;
      const parameter = onErrorParameter(definition);
      if (parameter) {
        return (
          parameter.type === "ObjectPattern" &&
          messageBinding(parameter) === name
        );
      }
      if (definition.type !== "Variable" || !node.init) return false;
      if (node.id.type === "Identifier") return isRaw(node.init, seen);
      return (
        node.id.type === "ObjectPattern" &&
        messageBinding(node.id) === name &&
        isError(node.init)
      );
    };

    // Whether an expression puts the message on screen.
    const isRaw = (node, seen = new Set()) => {
      const target = unwrap(node);
      switch (target?.type) {
        case "MemberExpression":
          return (
            propertyName(target.property, target.computed) === "message" &&
            isError(target.object)
          );
        case "Identifier":
          return holdsMessage(variableOf(target), seen);
        case "LogicalExpression":
        case "BinaryExpression":
          return (
            (target.operator !== "&&" && isRaw(target.left, seen)) ||
            isRaw(target.right, seen)
          );
        case "ConditionalExpression":
          return (
            isRaw(target.consequent, seen) || isRaw(target.alternate, seen)
          );
        case "TemplateLiteral":
          return target.expressions.some((e) => isRaw(e, seen));
        // `message.error({ content })` and `t(key, { reason })`.
        case "ObjectExpression":
          return target.properties.some(
            (p) => p.type === "Property" && isRaw(p.value, seen),
          );
        case "CallExpression":
          return (
            target.callee.type === "Identifier" &&
            target.callee.name === "t" &&
            target.arguments.some((a) => isRaw(a, seen))
          );
        default:
          return false;
      }
    };

    // `message.error` and `app.message.error`.
    const isMessageError = (callee) => {
      const member = unwrap(callee);
      if (
        member.type !== "MemberExpression" ||
        propertyName(member.property, member.computed) !== "error"
      ) {
        return false;
      }
      const object = unwrap(member.object);
      return object.type === "MemberExpression"
        ? propertyName(object.property, object.computed) === "message"
        : object.name === "message";
    };

    return {
      CallExpression: (node) => {
        if (!isMessageError(node.callee)) return;
        for (const argument of node.arguments) {
          if (isRaw(argument)) {
            context.report({ node: argument, messageId: "rawMessage" });
          }
        }
      },
    };
  },
};

baiPlugin.rules["no-raw-on-error-message"] = noRawOnErrorMessageRule;

export const noRawOnErrorMessage = {
  files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
  ignores: [
    "src/astryx-theme/built/**",
    "**/*.test.*",
    "**/__test__/**",
    "**/__tests__/**",
    "**/*.stories.*",
  ],
  plugins: { bai: baiPlugin },
  rules: { "bai/no-raw-on-error-message": "error" },
};
