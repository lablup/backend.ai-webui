import {
  base,
  folderDirection,
  iconGlyphRestrictions,
  noFuncPath,
  noRawOnErrorMessage,
  noRoundedSizeValue,
  react,
  reactRestrictedSyntax,
  suspenseRootRestriction,
} from 'eslint-config-bai';
import jsonSchemaValidator from 'eslint-plugin-json-schema-validator';
import relayPlugin from 'eslint-plugin-relay';
import globals from 'globals';
import * as jsoncParser from 'jsonc-eslint-parser';
import { fileURLToPath } from 'node:url';

const crossPackageRelativeImportBan = {
  regex: '\\.\\./packages/',
  message:
    "Import workspace packages by name ('backend.ai-ui', 'backend.ai-client'), not by a relative path into packages/. A new entry point goes in the package's exports.",
};
// Shared base for `no-restricted-imports` so the per-file allowlist blocks
// below can re-declare the rule (flat-config rule configs replace, not merge)
// without duplicating these entries.
// `locale` and `theme` are published subpath exports, not deep reaches into internals.
const buiSubpathPattern = {
  group: ['backend.ai-ui/*', '!backend.ai-ui/locale', '!backend.ai-ui/theme'],
};
const baseRestrictedImportPatterns = [
  buiSubpathPattern,
  {
    group: ['backend.ai-client/*'],
    message:
      "Import from 'backend.ai-client' only. A new entry point goes in the package's exports.",
  },
  crossPackageRelativeImportBan,
  // ADR 0009: Astryx is reached only through its @lablup/ui-common mirror.
  {
    group: ['@astryxdesign/*'],
    message:
      'Import Astryx through @lablup/ui-common: @astryxdesign/core/<X> -> @lablup/ui-common/<X>, @astryxdesign/lab -> @lablup/ui-common/lab (ADR 0009).',
  },
  {
    group: [
      '**/pages/**/components/**',
      '**/pages/**/hooks/**',
      '**/pages/**/helper/**',
    ],
    message:
      'Page-local modules are private to their page folder; move the module to react/src (or BUI / ui-common) once shared code needs it (ADR 0024).',
  },
];
const restrictedImportPatterns = [
  ...baseRestrictedImportPatterns,
  {
    group: ['posthog-js', 'posthog-js/*'],
    message:
      'posthog-js is imported only by src/components/ProductAnalytics.tsx, which routes.tsx loads only when domainConfig.analytics is set (ADR 0039).',
  },
];
// `no-restricted-imports` sees only static imports and re-exports.
const posthogDynamicImportBan = [
  'ImportExpression[source.value=/^posthog-js/]',
  'ImportExpression > TemplateLiteral.source[quasis.0.value.cooked=/^posthog-js/]',
  "CallExpression[callee.name='require'][arguments.0.value=/^posthog-js/]",
].map((selector) => ({
  selector,
  message:
    'posthog-js is imported only by src/components/ProductAnalytics.tsx, statically (ADR 0039).',
}));
const astryxDynamicImportBan = [
  'ImportExpression[source.value=/^@astryxdesign\\u002F/]',
  'ImportExpression > TemplateLiteral.source[quasis.0.value.cooked=/^@astryxdesign\\u002F/]',
  "CallExpression[callee.name='require'][arguments.0.value=/^@astryxdesign\\u002F/]",
  'TSImportType[argument.literal.value=/^@astryxdesign\\u002F/]',
].map((selector) => ({
  selector,
  message:
    'Import Astryx through @lablup/ui-common, dynamic imports and require() included (ADR 0009).',
}));
// ADR 0014: ui-common's form controls are imported as BAI* from backend.ai-ui.
// Types and helpers on the same subpaths stay importable. `Selector` has only
// the antd-shaped BAISelect (ADR 0017).
const formControlImportBans = [
  ['CheckboxInput'],
  ['CheckboxList', 'CheckboxListItem'],
  ['DateInput'],
  ['DateRangeInput'],
  ['DateTimeInput'],
  ['FileInput'],
  ['MultiSelector'],
  ['NumberInput'],
  ['PasswordInput'],
  ['RadioList', 'RadioListItem'],
  ['SegmentedControl', 'SegmentedControlItem'],
  ['Selector'],
  ['Slider'],
  ['Switch'],
  ['TagsInput'],
  ['TextArea'],
  ['TextInput'],
  ['TimeInput'],
  ['Tokenizer'],
  ['Typeahead'],
].map((importNames) => ({
  name: `@lablup/ui-common/${importNames[0]}`,
  importNames,
  message:
    importNames[0] === 'Selector'
      ? "Import BAISelect from 'backend.ai-ui' (ADR 0017)."
      : `Import ${importNames
          .map((name) =>
            name === 'SegmentedControlItem'
              ? 'BAISegmentedControlItem'
              : `BAI${name}`,
          )
          .join(' / ')} from 'backend.ai-ui' (ADR 0014).`,
}));
// ui-common ships DateTimeRangeInput under components/ only, not at a top-level subpath.
formControlImportBans.push({
  name: '@lablup/ui-common/components/DateTimeRangeInput',
  importNames: ['DateTimeRangeInput'],
  message: "Import BAIDateTimeRangeInput from 'backend.ai-ui' (ADR 0014).",
});
// PasswordInput is reachable under components/ as well as its top-level subpath.
formControlImportBans.push({
  name: '@lablup/ui-common/components/PasswordInput',
  importNames: ['PasswordInput'],
  message: "Import BAIPasswordInput from 'backend.ai-ui' (ADR 0014).",
});
// FR-3428: the URL owns the current project on `/project/:projectName/*`
// routes (FR-3055). Components switch projects through `useSwitchProject`; the
// raw setter is reserved for the URL→atom sync layer (allowlist block below).
const setCurrentProjectBan = {
  group: ['**/useCurrentProject'],
  importNames: ['useSetCurrentProject'],
  message:
    "Use 'useSwitchProject' from 'src/hooks/useRouteScope' instead — the URL owns the current project on project-scoped routes (FR-3055/FR-3428).",
};
const restrictedImportPaths = [
  {
    name: 'react-router-dom',
    importNames: ['useNavigate', 'Navigate'],
    message:
      "Use 'useWebUINavigate' from 'src/hooks' or '<WebUINavigate>' from 'src/components/WebUINavigate' instead.",
  },
  {
    name: 'react-router',
    importNames: ['useNavigate', 'Navigate'],
    message:
      "Use 'useWebUINavigate' from 'src/hooks' or '<WebUINavigate>' from 'src/components/WebUINavigate' instead.",
  },
  ...formControlImportBans,
];

const devToolImportBan = [
  "ImportDeclaration[importKind!='type'][source.value=/^backend\\.ai-(graphql-devtools|review-overlay)(\\u002F|$)/]",
  'ExportNamedDeclaration[source.value=/^backend\\.ai-(graphql-devtools|review-overlay)(\\u002F|$)/]',
  'ExportAllDeclaration[source.value=/^backend\\.ai-(graphql-devtools|review-overlay)(\\u002F|$)/]',
  'ImportExpression[source.value=/^backend\\.ai-(graphql-devtools|review-overlay)(\\u002F|$)/]',
].map((selector) => ({
  selector,
  message:
    'Dev-only tool packages are loaded only by vite.config.ts; app code may import their types with `import type` (ADR 0030).',
}));
const restrictedSyntax = [
  ...reactRestrictedSyntax,
  {
    selector: "JSXOpeningElement[name.name='style']",
    message:
      'Direct <style> elements are forbidden (CSP nonce safety). Import a co-located .css file instead, and drive runtime-variable values through CSS custom properties.',
  },
  ...astryxDynamicImportBan,
  ...posthogDynamicImportBan,
  ...devToolImportBan,
];

// ADR 0073 section 1: the layers of react/src, highest first.
const folderLayers = [
  {
    name: 'entry files',
    paths: [
      'index.tsx',
      'App.tsx',
      'routes.tsx',
      'preload.ts',
      'components/DefaultProviders.tsx',
    ],
  },
  { name: 'pages', paths: ['pages'] },
  { name: 'components', paths: ['components', 'astryx-theme'] },
  { name: 'hooks', paths: ['hooks'] },
  { name: 'helper', paths: ['helper', 'diagnostics', 'lib'] },
  {
    name: 'base files',
    paths: [
      'global-stores.ts',
      'RelayEnvironment.ts',
      'jotaiStore.ts',
      'uuid.ts',
      'reportWebVitals.ts',
      'usePromiseTracker.ts',
      'ambient.d.ts',
      'types',
      'app-shim',
      'form-engine',
      '__generated__',
      'generated',
    ],
  },
];

export default [
  ...base,
  ...react,
  noFuncPath,
  noRoundedSizeValue,
  noRawOnErrorMessage,
  folderDirection({
    root: fileURLToPath(new URL('./src', import.meta.url)),
    layers: folderLayers,
    aliases: { src: '' },
    exclude: [
      '\\.(test|stories)\\.tsx?$',
      '\\.doc\\.ts$',
      '(^|/)__tests?__(/|$)',
      '^setupTests(\\.ts)?$',
    ],
    pageEntry: {
      pattern: '^pages/([^/]+)/\\1$',
      layers: ['components', 'hooks', 'helper'],
    },
    folderOrder: {
      scope: '^pages/[^/]+/',
      folders: ['components', 'hooks', 'helper'],
    },
  }),

  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2016,
      },
    },
  },

  {
    plugins: {
      relay: relayPlugin,
    },
    rules: {
      'relay/graphql-syntax': 'off',
      'relay/unused-fields': 'off',
      'relay/must-colocate-fragment-spreads': 'off',
    },
  },

  {
    files: ['**/*.ts', '**/*.tsx', 'src/**/*.{js,jsx,mjs,cjs}'],
    // `astryx theme build` output keeps its @astryxdesign/* ids (ADR 0009).
    ignores: ['src/astryx-theme/built/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [...restrictedImportPatterns, setCurrentProjectBan],
          paths: restrictedImportPaths,
        },
      ],
      // CSP: a raw <style> element carries no nonce and is dropped by a strict
      // `style-src 'nonce-...'` policy. Import a co-located .css file instead
      // (bundled, same-origin, covered by `style-src 'self'`) — to-astryx
      // ticket 33 retired the antd-style escape hatch this rule used to point
      // at. Values that must vary at runtime go through CSS custom properties
      // set inline or via `element.style.setProperty` (CSSOM writes are not
      // intercepted by CSP).
      'no-restricted-syntax': ['error', ...restrictedSyntax],
      // URLs, select values and request variables use `entityId`; Relay `id` is a store key only.
      'id-denylist': ['error', 'toLocalId', 'toGlobalId'],
    },
  },

  // Only the test setup may import `test-utils`, the source-only export of the
  // Relay mock resolvers (ADR 0036); the app build would bundle it.
  {
    files: ['src/setupTests.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...restrictedImportPatterns.map((pattern) =>
              pattern === buiSubpathPattern
                ? {
                    group: [
                      ...buiSubpathPattern.group,
                      '!backend.ai-ui/test-utils',
                    ],
                  }
                : pattern,
            ),
            setCurrentProjectBan,
          ],
          paths: restrictedImportPaths,
        },
      ],
    },
  },

  // UI source also may not draw icons with font glyphs (.claude/rules/icons-not-font-glyphs.md);
  // a rule config replaces, so the entries above are repeated.
  {
    files: ['src/**/*.{ts,tsx,js,jsx,mjs,cjs}'],
    ignores: [
      'src/astryx-theme/built/**',
      '**/*.test.*',
      '**/__test__/**',
      '**/__tests__/**',
      '**/*.stories.*',
      '**/*.doc.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...restrictedSyntax,
        ...iconGlyphRestrictions,
        suspenseRootRestriction,
      ],
    },
  },

  // FR-3414 / FR-3415 (ADR 0001): the project-agnostic surface — the whole
  // `/admin/*` subtree — operates above project scope, so its sources must never read
  // the ambient current project. Converted components receive the decision
  // via their required `project` prop instead; `useCurrentScope` reads it too.
  // This list must stay in sync with `PROJECT_AGNOSTIC_MENU_KEYS`
  // (react/src/helper/projectAgnosticRoutes.ts); the mapping from menu key to
  // page component is:
  //   admin-session      -> AdminSessionPage
  //   admin-deployments  -> AdminDeployment*Page / AdminModelCardListPage /
  //                         AdminRuntimeVariantDetailPage
  //   admin-data         -> AdminVFolderNodeListPage
  //   credential         -> AdminUsersPage
  //   resource-policy    -> ResourcePolicyPage
  //   scheduler          -> SchedulerPage / SchedulingProfileDetailPage
  //   admin-audit-log    -> AdminAuditLogPage
  //   agent              -> ResourcesPage
  //   ingress-gateway-group      -> AdminIngressGatewayGroup*Page
  //   project            -> ProjectPage
  //   settings           -> redirects to system-settings (Configurations tab)
  //   system-settings    -> WebUISettingsPage
  //   maintenance        -> MaintenancePage
  //   diagnostics        -> DiagnosticsPage
  //   rbac               -> RBACManagementPage
  //   branding           -> BrandingPage
  //   information        -> InformationPage
  //   environment        -> EnvironmentPage                        (FR-3415)
  //   reservoir          -> ReservoirPage / ReservoirArtifactDetailPage
  //                                                                (FR-3415)
  //   admin-dashboard    -> AdminDashboardPage + DashboardPanels/** (#10583;
  //                         the project admin variant takes its URL project)
  //   admin-chat         -> ChatPage + Chat/** (the project admin variant
  //                         takes its URL project)
  // NOTE: this block redeclares `no-restricted-imports`, which REPLACES the
  // global options above for these files, so the global paths/patterns are
  // repeated here (patterns must be all-strings or all-objects, hence the
  // object form).
  // DeploymentDetailPage and SessionDetailPage are excluded: they serve three URL
  // spaces and are sanctioned page-level ambient readers (see the ADR).
  // src/helper/adminRouteLint.test.ts checks the `/admin` routes against this list.
  {
    files: [
      'src/pages/{AdminSessionPage,AdminVFolderNodeListPage,AdminDeploymentPage,AdminDeploymentPresetSettingPage,AdminRuntimeVariantDetailPage,AdminAuditLogPage,AdminUsersPage,ResourcePolicyPage,SchedulerPage,SchedulingProfileDetailPage,ResourcesPage,AdminIngressGatewayGroupListPage,AdminIngressGatewayGroupDetailPage,ProjectPage,WebUISettingsPage,MaintenancePage,DiagnosticsPage,RBACManagementPage,BrandingPage,EnvironmentPage,ReservoirPage,ReservoirArtifactDetailPage,InformationPage,AdminDashboardPage,ChatPage}/**',
      'src/components/DashboardPanels/**',
      'src/components/Chat/**',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...restrictedImportPatterns,
            setCurrentProjectBan,
            { group: ['@lobehub/fluent-emoji'] },
            {
              group: ['**/useCurrentProject'],
              importNames: ['useCurrentProjectValue', 'useCurrentScope'],
              message:
                'Project-agnostic surfaces have no ambient project context (ADR-0001, docs/adr/0001-explicit-project-prop-contract.md). ' +
                'Pass an explicit `project` prop (or `null` + in-modal selection) instead of reading the ambient current project; ' +
                'take the domain and user ids from `useCurrentUserInfo`.',
            },
          ],
          paths: [
            {
              name: 'antd-style',
              importNames: ['useThemeMode'],
              message: "Use 'src/hooks/useThemeMode' instead.",
            },
            {
              name: 'react-router-dom',
              importNames: ['useNavigate', 'Navigate'],
              message:
                "Use 'useWebUINavigate' from 'src/hooks' or '<WebUINavigate>' from 'src/components/WebUINavigate' instead.",
            },
            {
              name: 'react-router',
              importNames: ['useNavigate', 'Navigate'],
              message:
                "Use 'useWebUINavigate' from 'src/hooks' or '<WebUINavigate>' from 'src/components/WebUINavigate' instead.",
            },
            ...formControlImportBans,
          ],
        },
      ],
    },
  },

  {
    // Allowlist for the raw `useSetCurrentProject` setter (FR-3428):
    //  - useCurrentProject.tsx / useRouteScope.ts — the setter's home module
    //    and the `useSwitchProject` implementation.
    //  - ProjectScopeLayout.tsx — the URL→atom sync layer that converges the
    //    atom to the `:projectName` URL segment.
    //  - WebUIHeaderProjectSelect.tsx — the admin-mode-exit confirm flow, which
    //    must set the atom AND navigate to a goBackPath-derived target in one
    //    step. Extracted out of WebUIHeader.tsx in FR-3414 so the header can
    //    skip mounting it entirely on project-agnostic routes.
    files: [
      'src/hooks/useCurrentProject.tsx',
      'src/hooks/useRouteScope.ts',
      'src/components/MainLayout/ProjectScopeLayout.tsx',
      'src/components/MainLayout/WebUIHeaderProjectSelect.tsx',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: restrictedImportPatterns,
          paths: restrictedImportPaths,
        },
      ],
    },
  },

  {
    files: ['src/components/ProductAnalytics.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [...baseRestrictedImportPatterns, setCurrentProjectBan],
          paths: restrictedImportPaths,
        },
      ],
    },
  },

  {
    files: ['vite.config.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...restrictedSyntax.filter(
          (entry) => !devToolImportBan.includes(entry),
        ),
      ],
    },
  },

  {
    files: ['**/*.test.*'],
    rules: {
      'no-console': 'off',
    },
  },

  {
    files: ['**/*.test.*', '**/__tests__/**'],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },

  {
    files: ['**/*.json'],
    languageOptions: {
      parser: jsoncParser,
    },
    plugins: {
      'json-schema-validator': jsonSchemaValidator,
    },
    rules: {
      'json-schema-validator/no-invalid': 'warn',
    },
  },

  {
    ignores: [
      '**/__generated__/**',
      'build/**',
      '**/*.tsx_',
      '**/*.ts_',
      // `astryx theme build` artifacts (see src/astryx-theme/built/index.ts).
      // verify.sh byte-compares them against the CLI output, so linters must
      // not touch them (same policy as prettierignore/.gitattributes).
      'src/astryx-theme/built/bai-r*',
    ],
  },
];
