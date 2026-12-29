import {
  base,
  folderDirection,
  iconGlyphRestrictions,
  noFuncPath,
  noRawOnErrorMessage,
  react,
  reactRestrictedSyntax,
  suspenseRootRestriction,
} from "eslint-config-bai";
import jsonSchemaValidator from "eslint-plugin-json-schema-validator";
import storybookPlugin from "eslint-plugin-storybook";
import * as jsoncParser from "jsonc-eslint-parser";
import globals from "globals";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Embedded inline (not referenced by path) so the schema CONTENT is part of
// the resolved config: editing i18n.schema.json then invalidates `--cache`d
// lint results for the locale files, which a `$schema` path alone would not.
// ADR 0009: Astryx is reached only through its @lablup/ui-common mirror.
const astryxImportBan = {
  group: ["@astryxdesign/*"],
  message:
    "Import Astryx through @lablup/ui-common: @astryxdesign/core/<X> -> @lablup/ui-common/<X>, @astryxdesign/lab -> @lablup/ui-common/lab (ADR 0009).",
};
// Files the Astryx CLI writes or reads keep the real @astryxdesign/* ids.
const astryxImportBanExempt = [
  "src/**/*.doc.ts",
  "src/astryx-docs/**",
  "src/astryx-theme-augmentations.d.ts",
];
// `no-restricted-imports` sees only static imports and re-exports.
const astryxDynamicImportBan = [
  "ImportExpression[source.value=/^@astryxdesign\\u002F/]",
  "ImportExpression > TemplateLiteral.source[quasis.0.value.cooked=/^@astryxdesign\\u002F/]",
  "CallExpression[callee.name='require'][arguments.0.value=/^@astryxdesign\\u002F/]",
  "TSImportType[argument.literal.value=/^@astryxdesign\\u002F/]",
].map((selector) => ({
  selector,
  message:
    "Import Astryx through @lablup/ui-common, dynamic imports and require() included (ADR 0009).",
}));

const i18nSchema = JSON.parse(
  fs.readFileSync(new URL("./i18n.schema.json", import.meta.url), "utf8"),
);

// ADR 0073 section 2: the layers of src, highest first.
const folderLayers = [
  { name: "package entry", paths: ["index.ts"] },
  { name: "components", paths: ["components"] },
  { name: "app-shim", paths: ["app-shim"] },
  { name: "hooks", paths: ["hooks"] },
  { name: "helper", paths: ["helper"] },
  {
    name: "base folders",
    paths: [
      "locale",
      "icons",
      "theme",
      "styles",
      "form-engine",
      "__generated__",
      "astryx-theme-augmentations.d.ts",
    ],
  },
];

export default [
  ...base,
  ...react,
  noFuncPath,
  noRawOnErrorMessage,
  folderDirection({
    root: fileURLToPath(new URL("./src", import.meta.url)),
    layers: folderLayers,
    aliases: { "backend.ai-ui": "", "backend.ai-ui/dist": "" },
    exclude: [
      "\\.(test|stories)\\.tsx?$",
      "\\.doc\\.ts$",
      "(^|/)__tests?__(/|$)",
      "^(tests|astryx-docs)(/|$)",
    ],
    packageEntry: "index.ts",
  }),

  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.es2016,
      },
    },
  },

  ...storybookPlugin.configs["flat/recommended"],

  {
    files: ["**/*.stories.tsx"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
    },
  },

  // Enforce that BUI components access translations through the internal
  // `useBAIi18n` hook only. Direct imports of i18n primitives from
  // `react-i18next` would re-introduce React-Context-based lookup, which
  // (under pnpm dedup) shadows the host app's i18n and surfaces raw keys
  // on screen — the exact class of bug FR-2986 eliminates.
  //
  // All three banned bindings (`useTranslation` hook, `withTranslation` HOC,
  // `<Translation>` render-prop) are different injection mechanisms for the
  // same thing — a Context-derived `t`. The project is fully function-
  // component / hook-based (`'use memo'` directive), so `useBAIi18n()` is
  // the single replacement for all three; we do not maintain a separate
  // BUI-instance-bound HOC or render-prop component.
  //
  // `useBAIi18n.ts` is exempted because it is the one place that is *allowed*
  // to call into `react-i18next` directly (with explicit `{ i18n }` binding).
  // Every other BUI source file routes i18n access through it.
  {
    files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    ignores: [
      "src/hooks/useBAIi18n.ts",
      "**/*.test.*",
      "**/*.stories.*",
      "**/__test__/**",
      ...astryxImportBanExempt,
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [astryxImportBan],
          paths: [
            {
              name: "react-i18next",
              importNames: [
                "useTranslation",
                "withTranslation",
                "Translation",
                "Trans",
                "I18nextProvider",
              ],
              message:
                "Use `useBAIi18n` from `<relative path>/hooks/useBAIi18n` (replaces useTranslation / withTranslation / Translation) instead. BUI components must bind explicitly to BUI's i18n instance — see FR-2986 / packages/backend.ai-ui/src/hooks/useBAIi18n.ts.",
            },
          ],
        },
      ],
    },
  },

  // The files the block above exempts from the react-i18next ban still get
  // the Astryx ban (a later block's rule config replaces an earlier one's).
  {
    files: [
      "src/hooks/useBAIi18n.ts",
      "**/*.test.*",
      "**/*.stories.*",
      "**/__test__/**",
      ".storybook/**/*.{ts,tsx,js,jsx,mjs,cjs}",
    ],
    ignores: astryxImportBanExempt,
    rules: {
      "no-restricted-imports": ["error", { patterns: [astryxImportBan] }],
    },
  },

  {
    files: [
      "src/**/*.{ts,tsx,js,jsx,mjs,cjs}",
      ".storybook/**/*.{ts,tsx,js,jsx,mjs,cjs}",
    ],
    ignores: astryxImportBanExempt,
    rules: {
      "no-restricted-syntax": [
        "error",
        ...reactRestrictedSyntax,
        ...astryxDynamicImportBan,
      ],
    },
  },

  // UI source also may not draw icons with font glyphs (.claude/rules/icons-not-font-glyphs.md);
  // a rule config replaces, so the entries above are repeated.
  {
    files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    ignores: [
      ...astryxImportBanExempt,
      "**/*.test.*",
      "**/__test__/**",
      "**/__tests__/**",
      "**/*.stories.*",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...reactRestrictedSyntax,
        ...astryxDynamicImportBan,
        ...iconGlyphRestrictions,
        suspenseRootRestriction,
      ],
    },
  },

  {
    files: ["**/*.test.*", "**/*.stories.*", "**/__test__/**"],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
    rules: {
      "no-console": "off",
    },
  },

  {
    files: ["**/*.snap"],
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        exports: "writable",
      },
    },
  },

  {
    files: ["src/locale/*.json"],
    languageOptions: {
      parser: jsoncParser,
    },
    plugins: {
      "json-schema-validator": jsonSchemaValidator,
    },
    rules: {
      "json-schema-validator/no-invalid": [
        "error",
        {
          schemas: [
            { fileMatch: ["**/src/locale/*.json"], schema: i18nSchema },
          ],
        },
      ],
    },
  },

  {
    ignores: ["**/*.graphql.*", "dist/**"],
  },
];
