import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { transformSync } from "oxc-transform-react";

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
        "Disallow useMemo and useCallback from react; the React Compiler memoizes.",
    },
    schema: [],
    messages: {
      banned:
        "Do not use {{name}}: write a plain value or function, which the React Compiler memoizes (.claude/rules/react-compiler-memoization.md).",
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

// `own` lists the props whose reads the pending state replaces.
const asyncButtons = {
  button: {
    names: new Set(["BAIButton", "Button", "IconButton"]),
    loading: new Set(["loading", "isLoading"]),
    handlers: new Set(["onClick", "action", "clickAction"]),
    own: new Set(["loading", "isLoading", "disabled", "isDisabled", "icon"]),
  },
  // Not `okButtonProps.loading`: it is how a modal stays closable while its action runs.
  modal: {
    names: new Set(["BAIModal", "BAIDeleteConfirmModal"]),
    loading: new Set(["confirmLoading"]),
    handlers: new Set(["onOk"]),
    own: new Set(["confirmLoading", "okButtonProps"]),
  },
};

// `useState` or `useTransition` when the initializer calls one of them.
const pendingStateHook = (init) => {
  if (init?.type !== "CallExpression") return undefined;
  const { callee } = init;
  const name =
    callee.type === "MemberExpression"
      ? keyName(callee.property, callee.computed)
      : keyName(callee);
  return name === "useState" || name === "useTransition" ? name : undefined;
};

// `cond ? save : undefined`, `cond && save`, `save as Handler`, `save!`.
const transparentWrappers = new Set([
  "ConditionalExpression",
  "LogicalExpression",
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
]);
const promiseMethods = new Set(["then", "catch", "finally"]);
// Their function child renders its content once; other functions may render it per row.
const formItems = new Set(["Form.Item", "BAIFormItem"]);

// `setBusy(false)`, `setBusy()`, `setBusy(undefined)` or `setBusy(null)`.
const isClearingCall = (identifier) => {
  const { parent } = identifier;
  if (parent.type !== "CallExpression" || parent.callee !== identifier) {
    return false;
  }
  const [value] = parent.arguments;
  return (
    value === undefined ||
    (value.type === "Literal" && !value.value) ||
    (value.type === "Identifier" && value.name === "undefined")
  );
};

// Reports a loading prop only when the pending state of the button's own handler can replace it (ADR 0068).
const noManualButtonLoading = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow a button loading prop bound to a local state that only tracks the button's own handler.",
    },
    schema: [],
    messages: {
      button:
        "`{{flag}}` only tracks this button's own handler. Drop the state and pass the handler as `action` (BAIButton) or `clickAction` (Astryx), returning or awaiting its promise, which shows the pending state itself (ADR 0068).",
      modal:
        "`{{flag}}` only tracks this modal's own `onOk`. Drop the state and return the promise from `onOk`, which keeps the OK button pending until it settles (ADR 0068).",
    },
  },
  create(context) {
    const { sourceCode } = context;

    const resolve = (identifier) => {
      let scope = sourceCode.getScope(identifier);
      while (scope) {
        const variable = scope.set.get(identifier.name);
        if (variable) return variable;
        scope = scope.upper;
      }
      return undefined;
    };
    const usesOf = (variable) =>
      variable.references.filter((reference) => !reference.init);

    const isInOwnProp = (node, element, props) => {
      for (let current = node; current; current = current.parent) {
        if (current.type === "JSXAttribute" && current.parent === element) {
          return props.has(current.name.name);
        }
      }
      return false;
    };

    const rendersOnce = (element, component) => {
      for (
        let current = element;
        current && current !== component;
        current = current.parent
      ) {
        if (!isFunction(current)) continue;
        const { parent } = current;
        if (
          parent.type !== "JSXExpressionContainer" ||
          parent.parent.type !== "JSXElement" ||
          !formItems.has(sourceCode.getText(parent.parent.openingElement.name))
        ) {
          return false;
        }
      }
      return true;
    };

    // False for a function or a function name that something else may call after
    // the handler settles: a timer, a listener, an object property, a ref.
    const runsWithCaller = (start, setter) => {
      let node = start;
      while (transparentWrappers.has(node.parent.type)) node = node.parent;
      const { parent } = node;
      if (parent.type === "JSXExpressionContainer") return true;
      if (parent.type !== "CallExpression") return false;
      const { callee } = parent;
      return (
        callee === node ||
        (callee.type === "MemberExpression" &&
          promiseMethods.has(keyName(callee.property, callee.computed))) ||
        // `startTransition(() => …)`
        (callee.type === "Identifier" && resolve(callee) === setter)
      );
    };

    // True when the node runs only as part of the element's handler: inside the
    // handler prop, or inside a local function that only such code uses.
    const runsInHandler = (node, element, kind, component, setter, seen) => {
      if (!runsWithCaller(node, setter)) return false;
      for (
        let current = node;
        current && current !== component;
        current = current.parent
      ) {
        const { parent } = current;
        if (current.type === "JSXAttribute") {
          if (current.parent === element) {
            return kind.handlers.has(current.name.name);
          }
          return false;
        }
        if (!isFunction(current)) continue;
        const owner =
          current.type === "FunctionDeclaration"
            ? current
            : parent.type === "VariableDeclarator"
              ? parent
              : undefined;
        if (!owner) {
          if (!runsWithCaller(current, setter)) return false;
          continue;
        }
        if (seen.has(owner)) return true;
        seen.add(owner);
        const uses = sourceCode.getDeclaredVariables(owner)[0];
        return (
          uses !== undefined &&
          usesOf(uses).length > 0 &&
          usesOf(uses).every((reference) =>
            runsInHandler(
              reference.identifier,
              element,
              kind,
              component,
              setter,
              seen,
            ),
          )
        );
      }
      return false;
    };

    const operandsOf = (node) =>
      node.type === "LogicalExpression" && node.operator === "||"
        ? [...operandsOf(node.left), ...operandsOf(node.right)]
        : [node];

    return {
      JSXAttribute(node) {
        const element = node.parent;
        const entry = Object.entries(asyncButtons).find(
          ([, { names, loading }]) =>
            names.has(element.name.name) && loading.has(node.name.name),
        );
        if (!entry || node.value?.type !== "JSXExpressionContainer") return;
        const [messageId, kind] = entry;
        for (const operand of operandsOf(node.value.expression)) {
          if (operand.type !== "Identifier") continue;
          const flag = resolve(operand);
          const declarator = flag?.defs[0]?.node;
          if (
            declarator?.type !== "VariableDeclarator" ||
            declarator.id.type !== "ArrayPattern" ||
            !pendingStateHook(declarator.init)
          ) {
            continue;
          }
          const [flagId, setterId] = declarator.id.elements;
          if (
            flagId?.name !== operand.name ||
            setterId?.type !== "Identifier"
          ) {
            continue;
          }
          const setter = sourceCode
            .getDeclaredVariables(declarator)
            .find((variable) => variable.name === setterId.name);
          const component = flag.scope.block;
          const setterUses = usesOf(setter);
          if (
            setterUses.length > 0 &&
            // A transition clears its own flag.
            (pendingStateHook(declarator.init) === "useTransition" ||
              setterUses.some(({ identifier }) =>
                isClearingCall(identifier),
              )) &&
            rendersOnce(element, component) &&
            usesOf(flag).every((reference) =>
              isInOwnProp(reference.identifier, element, kind.own),
            ) &&
            setterUses.every((reference) =>
              runsInHandler(
                reference.identifier,
                element,
                kind,
                component,
                setter,
                new Set(),
              ),
            )
          ) {
            context.report({
              node,
              messageId,
              data: { flag: operand.name },
            });
          }
        }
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

const hasNoMemoDirective = (node) => {
  const body = node.type === "Program" ? node.body : node.body.body;
  return (
    Array.isArray(body) &&
    body.some((statement) => statement.directive === "use no memo")
  );
};

// The name the compiler selects a component or hook by (ADR 0061, Decision 2).
const compiledName = /^(?:[A-Z]|use[A-Z0-9])/;

// Runs the compiler of the build with its options (ADR 0061), so the two agree (ADR 0075).
const noReactCompilerSkip = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow components and hooks that the React Compiler leaves uncompiled.",
    },
    schema: [],
    messages: {
      skipped:
        "The React Compiler leaves `{{name}}` uncompiled, so nothing in it is memoized. Line {{line}}: {{reason}} (.claude/rules/react-compiler-memoization.md, rule 8).",
      skippedFile:
        "The React Compiler leaves every component and hook in this file uncompiled because of this comment: {{reason}} (.claude/rules/react-compiler-memoization.md, rule 8).",
    },
  },
  create(context) {
    const { sourceCode } = context;
    const isCompiled = (fn) => compiledName.test(boundName(fn));
    let optOuts = 0;
    return {
      ":function"(node) {
        if (isCompiled(node) && hasNoMemoDirective(node)) optOuts += 1;
      },
      "Program:exit"() {
        const { text } = sourceCode;
        const { errors } = transformSync(context.physicalFilename, text, {
          reactCompiler: { reportDiagnostics: true },
        });
        if (errors.length === 0) return;
        const bytes = Buffer.from(text);
        const comments = new Set(
          sourceCode.getAllComments().map((comment) => comment.range[0]),
        );
        // The compiler counts UTF-8 bytes, ESLint counts UTF-16 units.
        const diagnostics = errors
          .filter(({ labels }) => labels?.length)
          .map(({ message, labels }) => ({
            message,
            index: bytes.subarray(0, labels[0].start).toString().length,
          }));
        const reported = new Set();
        for (const { message, index } of diagnostics) {
          const functions = [];
          for (
            let node = sourceCode.getNodeByRangeIndex(index);
            node;
            node = node.parent
          ) {
            if (isFunction(node)) functions.unshift(node);
          }
          // A factory is not compiled itself, the component inside it is.
          const compiled = functions.filter(isCompiled);
          const fn = compiled[0] ?? functions[0];
          const isOptedOut = compiled.some(hasNoMemoDirective);
          const start = sourceCode.getLocFromIndex(index);
          const reason = message.replace(/^\(BuildHIR::[^)]*\) /, "");
          if (hasNoMemoDirective(sourceCode.ast)) continue;
          // A disable comment repeats once per function it stops, opted out or
          // not, so one that stops more than its own function stops the file.
          const own = fn && !isOptedOut ? 1 : 0;
          const stopsFile =
            comments.has(index) &&
            diagnostics.filter((other) => other.index === index).length >
              optOuts + own;
          if (stopsFile) {
            if (reported.has(index)) continue;
            reported.add(index);
            context.report({
              loc: { start, end: start },
              messageId: "skippedFile",
              data: { reason },
            });
            continue;
          }
          if (!fn || isOptedOut || reported.has(fn)) continue;
          reported.add(fn);
          let nameNode = fn;
          while (
            nameNode !== null &&
            nameNode.type !== "VariableDeclarator" &&
            !nameNode.id
          ) {
            nameNode = nameNode.parent;
          }
          const name = boundName(fn);
          context.report({
            loc: (name && nameNode?.id.loc) || {
              start: fn.loc.start,
              end: fn.loc.start,
            },
            messageId: "skipped",
            data: { name: name ?? "this function", line: start.line, reason },
          });
        }
      },
    };
  },
};

export const baiPlugin = {
  meta: {
    name: "eslint-plugin-bai",
    // ESLint's cache keys a plugin by name@version, so the version follows this
    // file's content and the compiler that no-react-compiler-skip runs.
    version: createHash("sha256")
      .update(readFileSync(new URL(import.meta.url)))
      .update(
        readFileSync(
          new URL(import.meta.resolve("oxc-transform-react/package.json")),
        ),
      )
      .digest("hex")
      .slice(0, 12),
  },
  rules: {
    "no-manual-button-loading": noManualButtonLoading,
    "lodash-namespace-import": lodashNamespaceImport,
    "no-manual-memoization": noManualMemoization,
    "no-nested-component": noNestedComponent,
    "no-react-compiler-skip": noReactCompilerSkip,
  },
};

export default baiPlugin;
