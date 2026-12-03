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

// Symbols the old static Pretendard drew that no self-hosted text font covers now (cmap minus the slices'
// unicode-range, Ubuntu and Roboto cmaps, letters/marks/spaces/format chars; fontTools). U+FE0F after one = emoji, allowed.
const fontlessGlyph = String.raw`[\u{2C2}-\u{2C5}\u{2D2}-\u{2D7}\u{2DE}-\u{2DF}\u{2E5}-\u{2EB}\u{2ED}\u{2EF}-\u{2FF}\u{375}\u{37E}\u{384}-\u{385}\u{387}\u{3F6}\u{482}\u{E3F}\u{1FBD}\u{1FBF}-\u{1FC1}\u{1FCD}-\u{1FCF}\u{1FDD}-\u{1FDF}\u{1FED}-\u{1FEF}\u{1FFD}-\u{1FFE}\u{2011}-\u{2012}\u{2017}\u{2023}-\u{2024}\u{2027}\u{2031}\u{2037}-\u{2038}\u{203D}\u{203F}-\u{2041}\u{2043}\u{2045}-\u{205E}\u{2070}\u{2075}-\u{2079}\u{2080}\u{2085}-\u{208E}\u{20A0}-\u{20A8}\u{20AA}-\u{20AB}\u{20AD}-\u{20BF}\u{2100}-\u{2101}\u{2105}-\u{2106}\u{2117}\u{211E}-\u{2120}\u{2123}\u{212E}\u{213B}\u{214D}\u{214F}\u{215A}\u{215F}\u{216A}-\u{216F}\u{217A}-\u{2182}\u{2185}-\u{2188}\u{21A9}-\u{21AA}\u{21B5}\u{21BA}-\u{21BB}\u{21DE}-\u{21DF}\u{21E4}-\u{21E5}\u{21EA}\u{2205}\u{2303}\u{2305}\u{2318}\u{2325}-\u{2327}\u{2329}-\u{232B}\u{2380}\u{2387}\u{238B}\u{23CE}-\u{23CF}\u{2423}\u{24EA}\u{24FF}\u{25A2}\u{25AA}\u{25BA}-\u{25BB}\u{25C4}-\u{25C5}\u{2600}\u{263C}\u{26A0}\u{2713}\u{2717}\u{2780}-\u{2789}\u{27EF}\u{27F5}-\u{27FA}\u{2985}-\u{2986}\u{2B06}\u{2B12}-\u{2B13}\u{2B1C}\u{2E18}\u{301A}-\u{301B}\u{301D}\u{309B}-\u{309C}\u{A92E}\u{E000}\u{E002}-\u{E05E}\u{E06A}-\u{E080}\u{E093}-\u{E096}\u{E0A5}-\u{E0E6}\u{E0F3}-\u{E11C}\u{E11E}-\u{E12A}\u{E131}-\u{E147}\u{E14E}-\u{E164}\u{EE01}-\u{EE05}\u{F000}-\u{F057}\u{F6C3}\u{FF5F}-\u{FF60}\u{1F10B}\u{1F12F}-\u{1F149}\u{1F150}-\u{1F16B}\u{1F170}-\u{1F189}\u{1F850}\u{1F852}\u{F0000}-\u{F0002}](?!\u{FE0F})`;
const fontlessGlyphMessage =
  "Use a lucide-react icon instead of this symbol glyph: the text fonts do not cover it (.claude/rules/icons-not-font-glyphs.md).";
export const iconGlyphRestrictions = [
  `Literal[value=/${fontlessGlyph}/u]`,
  `TemplateElement[value.cooked=/${fontlessGlyph}/u]`,
  `JSXText[value=/${fontlessGlyph}/u]`,
].map((selector) => ({ selector, message: fontlessGlyphMessage }));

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
