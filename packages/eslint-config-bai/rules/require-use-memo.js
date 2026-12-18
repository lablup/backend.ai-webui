// Requires the `'use memo'` directive in every module-level component and custom hook, because the
// React Compiler runs in annotation mode (.claude/rules/react-compiler-memoization.md).
// `'use no memo'` opts a function out.

const COMPONENT_NAME = /^[A-Z]/;
const HOOK_NAME = /^use[A-Z0-9]/;
const DIRECTIVES = new Set(["use memo", "use no memo"]);

const isFunction = (node) =>
  node?.type === "ArrowFunctionExpression" ||
  node?.type === "FunctionExpression" ||
  node?.type === "FunctionDeclaration";

// The function a module-level binding holds, through wrappers such as memo(forwardRef(fn)).
const unwrap = (node) => {
  let current = node;
  for (let depth = 0; depth < 3 && current; depth += 1) {
    if (isFunction(current)) return current;
    if (current.type === "CallExpression") {
      current = current.arguments.find(
        (arg) => isFunction(arg) || arg.type === "CallExpression",
      );
    } else if (
      current.type === "TSAsExpression" ||
      current.type === "TSSatisfiesExpression"
    ) {
      current = current.expression;
    } else {
      return null;
    }
  }
  return isFunction(current) ? current : null;
};

const isModuleLevel = (node) =>
  node.parent?.type === "Program" ||
  node.parent?.type === "ExportNamedDeclaration" ||
  node.parent?.type === "ExportDefaultDeclaration";

const isHookCall = (callee) =>
  (callee.type === "Identifier" && HOOK_NAME.test(callee.name)) ||
  (callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.property.type === "Identifier" &&
    HOOK_NAME.test(callee.property.name));

const hasDirective = (fn) => {
  if (fn.body.type !== "BlockStatement") return false;
  for (const statement of fn.body.body) {
    if (statement.type !== "ExpressionStatement" || !statement.directive) {
      return false;
    }
    if (DIRECTIVES.has(statement.directive)) return true;
  }
  return false;
};

/** @type {import('eslint').Rule.RuleModule} */
export const requireUseMemo = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description:
        "Require the 'use memo' directive at the top of module-level components and custom hooks",
    },
    messages: {
      missing:
        "Add 'use memo' as the first statement of the {{kind}} `{{name}}`: the React Compiler runs in annotation mode and skips it otherwise (.claude/rules/react-compiler-memoization.md). Use 'use no memo' to opt out.",
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode;
    // name, kind and whether JSX or a hook call appears inside, per candidate function.
    const candidates = new Map();
    const open = [];

    const candidateFor = (fn) => {
      if (fn.async || fn.generator) return null;
      let name = fn.id?.name;
      let node = fn.id;
      if (fn.type === "FunctionDeclaration") {
        if (!isModuleLevel(fn)) return null;
      } else {
        let holder = fn.parent;
        while (
          holder &&
          (holder.type === "CallExpression" ||
            holder.type === "TSAsExpression" ||
            holder.type === "TSSatisfiesExpression")
        ) {
          holder = holder.parent;
        }
        if (
          holder?.type === "VariableDeclarator" &&
          holder.id.type === "Identifier" &&
          isModuleLevel(holder.parent) &&
          unwrap(holder.init) === fn
        ) {
          name = holder.id.name;
          node = holder.id;
        } else if (
          holder?.type === "ExportDefaultDeclaration" &&
          unwrap(holder.declaration) === fn
        ) {
          // export default memo(function Name() {}) keeps the function's own name.
        } else {
          return null;
        }
      }
      if (!name) return null;
      if (HOOK_NAME.test(name)) return { name, node, kind: "hook", used: true };
      if (COMPONENT_NAME.test(name))
        return { name, node, kind: "component", used: false };
      return null;
    };

    const markUsed = () => {
      for (const fn of open) candidates.get(fn).used = true;
    };

    const enter = (fn) => {
      const candidate = candidateFor(fn);
      if (!candidate) return;
      candidates.set(fn, candidate);
      open.push(fn);
    };

    const fix = (fn) => (fixer) => {
      if (fn.body.type === "BlockStatement") {
        const first = fn.body.body[0];
        if (!first) {
          return fixer.insertTextAfterRange(
            [fn.body.range[0], fn.body.range[0] + 1],
            "\n'use memo';\n",
          );
        }
        const line = sourceCode.lines[first.loc.start.line - 1];
        const indent = line.slice(0, line.search(/\S|$/));
        return fixer.insertTextBefore(first, `'use memo';\n${indent}`);
      }
      // An expression body becomes a block that returns it, its parentheses included.
      let start = fn.body;
      let end = fn.body;
      let before = sourceCode.getTokenBefore(start);
      let after = sourceCode.getTokenAfter(end);
      while (
        before?.value === "(" &&
        after?.value === ")" &&
        before.range[0] > fn.range[0]
      ) {
        start = before;
        end = after;
        before = sourceCode.getTokenBefore(start);
        after = sourceCode.getTokenAfter(end);
      }
      const range = [start.range[0], end.range[1]];
      const text = sourceCode.text.slice(range[0], range[1]);
      return fixer.replaceTextRange(
        range,
        `{\n'use memo';\nreturn ${text};\n}`,
      );
    };

    const exit = (fn) => {
      if (open.at(-1) !== fn) return;
      open.pop();
      const candidate = candidates.get(fn);
      if (!candidate.used || hasDirective(fn)) return;
      context.report({
        node: candidate.node,
        messageId: "missing",
        data: { name: candidate.name, kind: candidate.kind },
        fix: fix(fn),
      });
    };

    return {
      ":function": enter,
      ":function:exit": exit,
      JSXElement: markUsed,
      JSXFragment: markUsed,
      CallExpression(node) {
        if (isHookCall(node.callee)) markUsed();
      },
    };
  },
};

export const baiPlugin = {
  meta: { name: "eslint-plugin-bai" },
  rules: { "require-use-memo": requireUseMemo },
};
