import {
  baiPlugin,
  base,
  iconGlyphRestrictions,
  react,
  reactRestrictedSyntax,
  suspenseRootRestriction,
  suspenseWithPreloadedModalRestriction,
} from "eslint-config-bai";
import jsonSchemaValidator from "eslint-plugin-json-schema-validator";
import storybookPlugin from "eslint-plugin-storybook";
import * as jsoncParser from "jsonc-eslint-parser";
import globals from "globals";
import fs from "node:fs";
// Separate from the import above so the two lists of shared rules change independently.
import {
  buiWrapperFiles,
  buiWrapperImportBans,
  lodashImportBans,
  lodashNamespaceImport,
} from "eslint-config-bai";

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

const reactI18nextBan = {
  name: "react-i18next",
  importNames: [
    "useTranslation",
    "withTranslation",
    "Translation",
    "Trans",
    "I18nextProvider",
  ],
  message:
    "Use `useBAIi18n` from `<relative path>/hooks/useBAIi18n` (replaces useTranslation / withTranslation / Translation) or `BAITrans` from `<relative path>/components/BAITrans` (replaces <Trans>) instead. BUI components must bind explicitly to BUI's i18n instance — see FR-2986 / packages/backend.ai-ui/src/hooks/useBAIi18n.ts.",
};

const i18nSchema = JSON.parse(
  fs.readFileSync(new URL("./i18n.schema.json", import.meta.url), "utf8"),
);

export default [
  ...base,
  ...react,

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

  {
    plugins: {
      bai: baiPlugin,
    },
    rules: {
      "bai/no-manual-button-loading": "error",
      "bai/no-manual-memoization": "error",
    },
  },

  // Tests and stories are not in the production bundle (ADR 0075).
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/**/*.{test,stories,doc}.{ts,tsx}",
      "src/**/{__test__,__tests__,__generated__}/**",
    ],
    rules: {
      "bai/no-react-compiler-skip": "error",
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
  // component / hook-based, so `useBAIi18n()` is
  // the single replacement for all three; we do not maintain a separate
  // BUI-instance-bound HOC or render-prop component.
  //
  // `useBAIi18n.ts` and `BAITrans.tsx` are exempted because they are the
  // two places that are *allowed* to call into `react-i18next` directly
  // (with explicit `{ i18n }` binding). Every other BUI source file routes
  // i18n access through them.
  {
    files: ["src/**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    ignores: [
      "src/hooks/useBAIi18n.ts",
      "src/components/BAITrans.tsx",
      "**/*.test.*",
      "**/*.stories.*",
      "**/__test__/**",
      ...astryxImportBanExempt,
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            astryxImportBan,
            ...lodashImportBans,
            ...buiWrapperImportBans,
          ],
          paths: [reactI18nextBan],
        },
      ],
    },
  },

  // A wrapper renders the ui-common component it replaces.
  {
    files: buiWrapperFiles,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [astryxImportBan, ...lodashImportBans],
          paths: [reactI18nextBan],
        },
      ],
    },
  },

  // The files the src block exempts from the react-i18next ban keep the other
  // bans (a later block's rule config replaces an earlier one's).
  {
    files: ["src/hooks/useBAIi18n.ts", "src/components/BAITrans.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            astryxImportBan,
            ...lodashImportBans,
            ...buiWrapperImportBans,
          ],
        },
      ],
    },
  },

  // Tests and stories may render the ui-common component a wrapper replaces (ADR 0059).
  {
    files: [
      "**/*.test.*",
      "**/*.stories.*",
      "**/__test__/**",
      ".storybook/**/*.{ts,tsx,js,jsx,mjs,cjs}",
    ],
    ignores: astryxImportBanExempt,
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [astryxImportBan, ...lodashImportBans] },
      ],
    },
  },

  // The Astryx-exempt files keep the lodash and wrapper bans (ADR 0059).
  {
    files: astryxImportBanExempt,
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [...lodashImportBans, ...buiWrapperImportBans] },
      ],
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
        suspenseWithPreloadedModalRestriction,
      ],
      "bai/no-nested-component": "error",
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
    files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    ...lodashNamespaceImport,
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
