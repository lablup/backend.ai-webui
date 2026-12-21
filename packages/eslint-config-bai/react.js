import eslintCommentsPlugin from "@eslint-community/eslint-plugin-eslint-comments";
import eslintReact from "@eslint-react/eslint-plugin";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import { importX } from "eslint-plugin-import-x";

// Without `to`, or with `type="disabled"`, BAILink renders a <button> whose text
// sits in an inner Text, so root `textOverflow` never reaches it (FR-3686).
export const bailinkEllipsisRestriction = {
  selector:
    "JSXOpeningElement[name.name='BAILink']:matches(:not(:has(JSXAttribute[name.name='to'])), :has(JSXAttribute[name.name='type'][value.value='disabled'])) > JSXAttribute[name.name='style'] Property[key.name='textOverflow']",
  message:
    '`textOverflow` in a BAILink\'s `style` cannot ellipsize a link rendered as a button (no `to`, or `type="disabled"`) — its text lives in an inner element. Use the `ellipsis` prop instead (FR-3686).',
};

const suspenseRoot =
  "JSXElement:matches([openingElement.name.name='Suspense'], [openingElement.name.property.name='Suspense'])";
const fnExpr = ":matches(ArrowFunctionExpression, FunctionExpression)";
const componentDeclarators = [
  "Program > VariableDeclaration",
  "Program > ExportNamedDeclaration > VariableDeclaration",
].map((d) => `${d} > VariableDeclarator`);
const componentExprs = [
  ...componentDeclarators,
  "Program > ExportDefaultDeclaration",
].flatMap((parent) => [
  `${parent} > ${fnExpr}`,
  `${parent} > CallExpression > ${fnExpr}`,
  `${parent} > CallExpression > CallExpression > ${fnExpr}`,
]);
const componentFunctions = [
  ...componentExprs,
  "Program > FunctionDeclaration",
  "Program > ExportNamedDeclaration > FunctionDeclaration",
  "Program > ExportDefaultDeclaration > FunctionDeclaration",
];
const controlFlow = ":matches(IfStatement, SwitchStatement, TryStatement)";
const componentOutputs = [
  ...componentExprs,
  ...componentFunctions.flatMap((fn) => [
    `${fn} > BlockStatement > ReturnStatement`,
    `${fn} > BlockStatement > ${controlFlow} ReturnStatement:not(${fn} > BlockStatement > ${controlFlow} :function ReturnStatement)`,
  ]),
];
export const suspenseRootRestriction = {
  selector: [
    ...componentOutputs.flatMap((output) => [
      `${output} > ${suspenseRoot}`,
      `${output} > :matches(ConditionalExpression, LogicalExpression) > ${suspenseRoot}`,
    ]),
    "ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name='Suspense'][local.name!='Suspense']",
  ].join(", "),
  message:
    "A component must not wrap its own output in <Suspense>, in any return shape, through another component in its file, or under a renamed Suspense import. Export the component that suspends and let each caller place the boundary (ADR 0051).",
};

const nullFallbackMessage =
  "An error boundary must not render null. Handle an expected error inside the component, or let an unexpected one reach a boundary with a visible fallback (ADR 0049, docs/adr/0049-error-boundary-fallback-policy.md).";
const fallbackPropFunction =
  "JSXAttribute[name.name=/^(fallbackRender|FallbackComponent)$/] > JSXExpressionContainer > :matches(ArrowFunctionExpression, FunctionExpression)";
export const nullFallbackErrorBoundaryRestrictions = [
  "JSXOpeningElement[name.name=/ErrorBoundary$/] > JSXAttribute[name.name='fallback'] > JSXExpressionContainer > Literal[raw='null']",
  `${fallbackPropFunction} > Literal[raw='null']`,
  `${fallbackPropFunction} > BlockStatement > ReturnStatement > Literal[raw='null']`,
].map((selector) => ({ selector, message: nullFallbackMessage }));
// Icon-like symbols (So/Sm in U+2190-2BFF, U+1F100-1F2FF, Pretendard's private use) no self-hosted text face
// draws, minus default emoji; regenerate with `uvx --python 3.13 --from fonttools --with brotli python scripts/pretendard-ranges.py --write`. U+FE0F after one (an emoji) is allowed.
const fontlessGlyph = String.raw`[\u{219A}-\u{21AF}\u{21B5}-\u{21BB}\u{21BD}-\u{21BF}\u{21C1}-\u{21C3}\u{21C6}-\u{21CC}\u{21CE}\u{21D5}-\u{21DF}\u{21E4}-\u{21E5}\u{21EA}-\u{21FF}\u{2201}\u{2204}-\u{2205}\u{220A}\u{220D}-\u{220E}\u{2210}\u{2214}\u{2216}-\u{2219}\u{221B}-\u{221C}\u{2221}\u{2223}-\u{2224}\u{222D}\u{222F}-\u{2233}\u{2238}-\u{223B}\u{223E}-\u{2242}\u{2244}\u{2246}-\u{2247}\u{2249}-\u{224F}\u{2254}-\u{2259}\u{225B}-\u{225F}\u{2263}\u{2268}-\u{2269}\u{226C}-\u{226D}\u{2274}-\u{2275}\u{2278}\u{227C}-\u{227F}\u{2288}-\u{2289}\u{228C}-\u{2294}\u{2298}\u{229A}-\u{22A2}\u{22A6}-\u{22BA}\u{22BD}-\u{22CD}\u{22D0}-\u{22D9}\u{22DC}-\u{22ED}\u{22F0}-\u{2305}\u{2307}\u{230C}-\u{2311}\u{2313}\u{2315}-\u{2319}\u{231C}-\u{2328}\u{232B}-\u{23E8}\u{23ED}-\u{23EF}\u{23F1}-\u{23F2}\u{23F4}-\u{244A}\u{2504}-\u{250B}\u{254C}-\u{2591}\u{2593}-\u{259F}\u{25A2}\u{25AA}-\u{25B0}\u{25B4}\u{25B8}\u{25BA}-\u{25BB}\u{25BE}\u{25C2}\u{25C4}-\u{25C5}\u{25CD}\u{25D2}-\u{25E5}\u{25E7}-\u{25EE}\u{25F0}-\u{25FC}\u{25FF}-\u{2604}\u{2607}-\u{260D}\u{2610}-\u{2613}\u{2616}-\u{261B}\u{2620}-\u{262E}\u{2630}-\u{263F}\u{2641}\u{2643}-\u{2647}\u{2654}-\u{265F}\u{2662}\u{2666}\u{266B}\u{266E}\u{2670}-\u{267E}\u{2680}-\u{2692}\u{2694}-\u{26A0}\u{26A2}-\u{26A9}\u{26AC}-\u{26BC}\u{26BF}-\u{26C3}\u{26C6}-\u{26CD}\u{26CF}-\u{26D3}\u{26D5}-\u{26E9}\u{26EB}-\u{26F1}\u{26F4}\u{26F6}-\u{26F9}\u{26FB}-\u{26FC}\u{26FE}-\u{2704}\u{2706}-\u{2709}\u{270C}-\u{2715}\u{2717}-\u{2719}\u{271B}-\u{2727}\u{2729}-\u{273C}\u{273E}-\u{274B}\u{274D}\u{274F}-\u{2752}\u{2758}-\u{2767}\u{2794}\u{2798}-\u{27AF}\u{27B1}-\u{27BE}\u{27C0}-\u{27C4}\u{27C7}-\u{27E5}\u{27F0}-\u{2962}\u{2964}\u{2966}-\u{2982}\u{2999}-\u{29D7}\u{29DC}-\u{29FB}\u{29FE}-\u{2AC4}\u{2AC7}-\u{2ACA}\u{2ACD}-\u{2B1A}\u{2B1D}-\u{2B4F}\u{2B51}-\u{2B54}\u{2B56}-\u{2BFF}\u{E000}\u{E002}-\u{E05E}\u{E06A}-\u{E080}\u{E093}-\u{E096}\u{E0A5}-\u{E0E6}\u{E0F3}-\u{E11C}\u{E11E}-\u{E12A}\u{E131}-\u{E147}\u{E14E}-\u{E164}\u{EE01}-\u{EE05}\u{F000}-\u{F057}\u{F6C3}\u{1F10D}-\u{1F18D}\u{1F18F}-\u{1F190}\u{1F19B}-\u{1F1AD}\u{1F200}\u{1F202}-\u{1F219}\u{1F21B}-\u{1F22E}\u{1F230}-\u{1F231}\u{1F237}\u{1F23B}-\u{1F248}\u{1F260}-\u{1F265}\u{F0000}-\u{F0002}](?!\u{FE0F})`;
const fontlessGlyphMessage =
  "This symbol is not in the text fonts and each OS draws it differently; use a lucide-react icon, or Kbd for a keyboard key (.claude/rules/icons-not-font-glyphs.md).";
export const iconGlyphRestrictions = [
  `Literal[value=/${fontlessGlyph}/u]`,
  `TemplateElement[value.cooked=/${fontlessGlyph}/u]`,
  `JSXText[value=/${fontlessGlyph}/u]`,
].map((selector) => ({ selector, message: fontlessGlyphMessage }));

// A later block that sets `no-restricted-syntax` replaces this list, so it must spread it.
export const reactRestrictedSyntax = [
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
];

export const react = [
  // eslint-plugin-react's recommended rules that have an @eslint-react counterpart (not all do).
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    plugins: {
      "@eslint-react": eslintReact,
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
        jsxPragma: null,
      },
    },
    rules: {
      "@eslint-react/no-missing-component-display-name": "error",
      "@eslint-react/no-missing-key": "error",
      "@eslint-react/jsx-no-comment-textnodes": "error",
      "@eslint-react/dom-no-unsafe-target-blank": "error",
      "@eslint-react/jsx-no-children-prop": "error",
      "@eslint-react/dom-no-dangerously-set-innerhtml-with-children": "error",
      "@eslint-react/dom-no-render": "error",
      "@eslint-react/dom-no-hydrate": "error",
      "@eslint-react/no-component-will-mount": "error",
      "@eslint-react/no-component-will-receive-props": "error",
      "@eslint-react/no-component-will-update": "error",
      "@eslint-react/no-direct-mutation-state": "error",
      "@eslint-react/dom-no-find-dom-node": "error",
      "@eslint-react/dom-no-render-return-value": "error",
      "@eslint-react/dom-no-unknown-property": "error",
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

  // A disable here would paper over a stale closure or a missing re-sync key.
  // Fix the dep list or move the read into a `useEffectEvent`
  // (.claude/rules/use-effect-event.md); existing sites are in the package
  // suppression baselines (ADR 0054).
  {
    plugins: {
      "@eslint-community/eslint-comments": eslintCommentsPlugin,
    },
    rules: {
      "@eslint-community/eslint-comments/no-restricted-disable": [
        "error",
        "react-hooks/exhaustive-deps",
      ],
      // A disable that names no rule covers exhaustive-deps too; its own id
      // keeps it out of the count above (ADR 0054, Rule id).
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",
    },
  },

  {
    plugins: {
      "import-x": importX,
    },
    rules: {
      "import-x/no-duplicates": "error",
    },
  },

  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["warn", ...reactRestrictedSyntax],
    },
  },
];

export default react;
