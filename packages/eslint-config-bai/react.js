import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import importPlugin from "eslint-plugin-import";

// Without `to`, or with `type="disabled"`, BAILink renders a <button> whose text
// sits in an inner Text, so root `textOverflow` never reaches it (FR-3686).
export const bailinkEllipsisRestriction = {
  selector:
    "JSXOpeningElement[name.name='BAILink']:matches(:not(:has(JSXAttribute[name.name='to'])), :has(JSXAttribute[name.name='type'][value.value='disabled'])) > JSXAttribute[name.name='style'] Property[key.name='textOverflow']",
  message:
    "`textOverflow` in a BAILink's `style` cannot ellipsize a link rendered as a button (no `to`, or `type=\"disabled\"`) — its text lives in an inner element. Use the `ellipsis` prop instead (FR-3686).",
};

const nullFallbackMessage =
  "An error boundary must not render null. Handle an expected error inside the component, let an unexpected one reach a boundary with a visible fallback, or give a component that renders no region a boundary that reports the error (ADR 0045, docs/adr/0045-error-boundary-fallback-policy.md).";
const fallbackPropFunction =
  "JSXAttribute[name.name=/^(fallbackRender|FallbackComponent)$/] > JSXExpressionContainer > :matches(ArrowFunctionExpression, FunctionExpression)";
export const nullFallbackErrorBoundaryRestrictions = [
  "JSXOpeningElement[name.name=/ErrorBoundary$/] > JSXAttribute[name.name='fallback'] > JSXExpressionContainer > Literal[raw='null']",
  `${fallbackPropFunction} > Literal[raw='null']`,
  `${fallbackPropFunction} > BlockStatement > ReturnStatement > Literal[raw='null']`,
].map((selector) => ({ selector, message: nullFallbackMessage }));

export const react = [
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat["jsx-runtime"],

  {
    settings: {
      react: {
        version: "detect",
      },
    },
  },

  reactHooksPlugin.configs.flat["recommended-latest"],

  {
    rules: {
      "react-hooks/exhaustive-deps": [
        "warn",
        {
          additionalHooks: "useRecoilCallback",
        },
      ],
    },
  },

  {
    plugins: {
      import: importPlugin,
    },
    rules: {
      "import/no-duplicates": "error",
    },
  },

  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        {
          selector: "ImportDeclaration[source.value=/^src\\u002F.+/]",
          message:
            "Use a relative import path instead of 'src/...'. Mixing absolute and relative paths in the same file is inconsistent; prefer relative paths.",
        },
        {
          selector: "JSXAttribute[name.name='style'] Property[key.name='all']",
          message:
            "Inline `all:` resets break Astryx anchor positioning on Chromium >= 151 — the anchor-name CSSOM getter returns the CSS-wide keyword, which poisons addAnchorName's list and detaches the layer to the viewport top-left (FR-3589). Use an explicit reset, or BAIIconWithTooltip for tooltip triggers.",
        },
        bailinkEllipsisRestriction,
        ...nullFallbackErrorBoundaryRestrictions,
      ],
    },
  },

  {
    files: ["**/*.tsx", "**/*.jsx"],
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
    },
  },
];

export default react;
