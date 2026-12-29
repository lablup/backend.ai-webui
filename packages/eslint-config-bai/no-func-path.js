// The manager serves REST below /api/v2 only (ADR 0055).
const FUNC_SEGMENT = /\/func(?=[/?#]|$)/;

export const noFuncPathRule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      funcPath:
        "The manager does not serve /func paths. Call the REST API below /api/v2 through backend.ai-client (ADR 0055).",
    },
  },
  create(context) {
    const check = (node, text) => {
      if (typeof text === "string" && FUNC_SEGMENT.test(text)) {
        context.report({ node, messageId: "funcPath" });
      }
    };
    return {
      Literal: (node) => check(node, node.value),
      TemplateElement: (node) =>
        check(node, node.value.cooked ?? node.value.raw),
    };
  },
};

export const noFuncPath = {
  files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
  ignores: [
    "src/astryx-theme/built/**",
    "**/*.test.*",
    "**/__test__/**",
    "**/__tests__/**",
    "**/*.stories.*",
  ],
  plugins: { bai: { rules: { "no-func-path": noFuncPathRule } } },
  rules: { "bai/no-func-path": "error" },
};
