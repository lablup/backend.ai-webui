import { relay } from './vite-plugins/relay';
import { schemaValidator } from './vite-plugins/schema-validator';
import stylexVite from '@stylexjs/unplugin/vite';
import react from '@vitejs/plugin-react';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import svgr from 'vite-plugin-svgr';
import { defineConfig } from 'vitest/config';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const buiSrc = resolve(projectRoot, 'packages/backend.ai-ui/src');
const buiArtifactDir = resolve(buiSrc, '__generated__');
const reactSrc = resolve(__dirname, 'src');
const reactArtifactDir = resolve(reactSrc, '__generated__');

const testInclude = [
  'src/**/*.{test,spec}.{ts,tsx}',
  'vite-plugins/**/*.{test,spec}.ts',
];
const testExclude = [
  '**/node_modules/**',
  '**/build/**',
  '**/__generated__/**',
];
const fsModuleCachePath = (project: string) =>
  resolve(projectRoot, 'node_modules/.experimental-vitest-cache', project);
const runsOnOneWorker =
  process.env.VITEST_MAX_WORKERS === '1' || availableParallelism() < 4;
const forkPoolTests = [
  'src/pages/ChatPage/components/Chat/ChatCardMessages.test.tsx',
  'src/pages/ChatPage/components/Chat/ChatCard.refresh.test.tsx',
  'src/pages/ChatPage/components/Chat/ChatCard.test.tsx',
  'src/pages/ChatPage/components/Chat/ChatHistory.test.ts',
  'src/pages/ChatPage/components/Chat/chatHistoryStore.test.ts',
  'src/components/Chat/ChatModel.test.ts',
  'src/pages/ChatPage/components/Chat/CustomEndpointForm.test.tsx',
  'src/components/Chat/customEndpointKeyStore.test.ts',
  'src/components/GlobalSearchPalette/GlobalSearchPalette.test.tsx',
  'src/components/WebUIAssistant/WebUIAssistantConnectModal.test.tsx',
  'src/components/WebUIAssistant/WebUIAssistantEndpointForm.test.tsx',
  'src/components/WebUIAssistant/assistantToolChat.test.ts',
  'src/helper/loadConfigFromWebServer.test.ts',
  'src/hooks/useBackendAIAppLauncher.errors.test.ts',
  'src/indexHtmlSplashBackspace.test.ts',
  'src/indexHtmlUnsupportedBrowser.test.ts',
  'src/pages/ChatPage/ChatPage.test.tsx',
  'src/pages/ChatPage/ChatPage.refresh.test.tsx',
  'src/pages/CliLoginPage/CliLoginPage.test.tsx',
  'src/pages/InteractiveLoginPage/InteractiveLoginPage.test.tsx',
];

/**
 * Vitest config for the `react/` workspace (FR-2609).
 *
 * Deliberately separate from `vite.config.ts`: the main Vite config contains
 * dev-server middlewares, `transformIndexHtml` hooks, PWA generation, and
 * other things that either do not apply in a test runner or would slow it
 * down. What we share with vite.config.ts is the TRANSFORM pipeline — the
 * Relay plugin (per-directory artifactDirectory) and the React Compiler.
 *
 * The intent is that a single source file produces the same transformed
 * code under both `vite:dev` and `vitest`, so tests and the running app
 * exercise identical code paths (e.g., React Compiler
 * optimisations are active in tests too).
 */
export default defineConfig({
  ssr: { resolve: { conditions: ['@backend.ai/source'] } },
  resolve: {
    conditions: ['@backend.ai/source', 'module-sync'],
    alias: [
      // Mirror the `src/` baseUrl import in tsconfig.json so
      // `import 'src/hooks/foo'` resolves under Vitest too.
      { find: /^src\//, replacement: reactSrc + '/' },
      // Same as vite.config.ts, so tests run the module the build ships.
      { find: /^react-relay$/, replacement: 'react-relay/hooks' },
      {
        find: /^backend\.ai-client$/,
        replacement: resolve(
          projectRoot,
          'packages/backend.ai-client/src/index.ts',
        ),
      },
      // Existing `.svg` (plain import, not SVGR `?react`) module mock.
      // SVGR `?react` imports are handled by `vite-plugin-svgr` below.
      {
        find: /\.svg$/,
        replacement: resolve(__dirname, '__test__/svg.mock.js'),
      },
      // CSS imports (both `.css` and `.css?raw`) go through the same mock.
      // Array-form aliases REPLACE the matched portion, so we have to match
      // the entire specifier. The regex below anchors both ends via `^.+`.
      {
        find: /^.+\.(css|less|scss|sass)(\?raw)?$/,
        replacement: resolve(__dirname, '__test__/rawCss.mock.js'),
      },
    ],
  },

  plugins: [
    // StyleX compiler — the same one `vite.config.ts` wires for the app
    // (ticket 01). Without it, any module that calls `stylex.create()` at
    // import time throws "Unexpected 'stylex.create' call at runtime", which
    // took out 10 test files that merely import a component using `xstyle`
    // (ticket 30). It must stay ahead of relay() and react(): all are `enforce: 'pre'`.
    //
    // `cssInjectionTarget` is intentionally omitted: vitest aliases every CSS
    // specifier to `__test__/rawCss.mock.js`, so nothing consumes the emitted
    // sheet — only the transform matters here.
    stylexVite({
      useCSSLayers: false,
      // Same anchor as the app build so generated class names match.
      unstable_moduleResolution: { type: 'commonJS', rootDir: projectRoot },
    }),
    relay([
      { srcDir: buiSrc, artifactDirectory: buiArtifactDir },
      { srcDir: reactSrc, artifactDirectory: reactArtifactDir },
    ]),
    react({ compiler: true }),
    svgr({ include: '**/*.svg?react' }),
    schemaValidator(),
  ],

  test: {
    globals: true,
    environment: 'jsdom',
    // Must stay above `setupTests.ts`'s 5s `asyncUtilTimeout`, or a `waitFor`
    // that exhausts its budget is cut off by the runner and reports a bare
    // timeout instead of the assertion diff that names the cause. FR-3617.
    testTimeout: 15_000,
    setupFiles: [resolve(__dirname, 'src/setupTests.ts')],
    vmMemoryLimit: '1024MB',
    projects: [
      {
        extends: true,
        test: {
          name: 'vm',
          pool: runsOnOneWorker ? 'forks' : 'vmForks',
          experimental: { fsModuleCachePath: fsModuleCachePath('vm') },
          include: testInclude,
          exclude: [...testExclude, ...forkPoolTests],
        },
      },
      {
        extends: true,
        test: {
          name: 'forks',
          pool: 'forks',
          include: forkPoolTests,
          experimental: { fsModuleCachePath: fsModuleCachePath('forks') },
        },
      },
    ],
    // ui-common's own components import their `.css`, which Node cannot load
    // when the package is externalized; let Vite transform it instead.
    server: { deps: { inline: [/@lablup\/ui-common/] } },
    deps: {
      optimizer: {
        client: {
          enabled: true,
          include: [
            '@astryxdesign/core',
            '@astryxdesign/core/*',
            '@astryxdesign/lab',
            '@lablup/ui-common > @astryxdesign/theme-neutral',
            'lodash-es',
            'lucide-react',
            '@testing-library/jest-dom',
            '@tanstack/react-query',
          ],
          exclude: ['react-dom', 'react-dom/client'],
        },
      },
    },

    // CI-only: the transform cache (node_modules/.experimental-vitest-cache)
    // is persisted by actions/cache in vitest-react.yml, cutting warm re-push
    // runs by ~45s. Escape hatch: `pnpm exec vitest --clearCache`.
    experimental: { fsModuleCache: !!process.env.CI },

    // Coverage settings: V8 provider is the fastest (Node's built-in V8
    // inspector with no Babel transform). `json` + `json-summary` are what
    // `davelosert/vitest-coverage-report-action` consumes for the PR comment;
    // `text` keeps a console summary. No `html`: nothing uploads `coverage/`
    // in CI (it was ~26 MB of discarded writes); pass `--coverage.reporter
    // html` locally for the drill-down UI.
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'json-summary'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.{test,spec}.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        'src/__generated__/**',
        'src/**/__generated__/**',
        'src/index.tsx',
      ],
    },
  },
});
