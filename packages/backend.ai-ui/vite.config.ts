import packageJson from './package.json' with { type: 'json' };
import react from '@vitejs/plugin-react';
import glob from 'fast-glob';
import { Features } from 'lightningcss';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  defineConfig,
  esmExternalRequirePlugin,
  transformWithOxc,
  type Plugin,
} from 'vite';
import dts from 'vite-plugin-dts';
import relay from 'vite-plugin-relay-lite';
import svgr from 'vite-plugin-svgr';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Rolldown matches `external` strings exactly, so bare names left subpaths like
// `react-dom/client` bundled — a second renderer that blank-screens consumers
// on any other React patch (#8595). i18next / react-i18next are dependencies
// rather than peers, so they stay bundled and keep BUI's i18n isolated.
const externalPatterns = [
  ...Object.keys(packageJson.peerDependencies).map(
    // `.` is the only regex metacharacter an npm package name can hold.
    (name) => new RegExp(`^${name.replaceAll('.', '\\.')}(/.*)?$`),
  ),
  // Core is no longer a peer (ADR 0009), but the few files still importing it
  // directly must not bundle a second copy of it.
  /^@astryxdesign\//,
];

const umdWithoutAmd = (): Plugin => ({
  name: 'bai-umd-without-amd',
  transform: {
    filter: { id: /[\\/]node_modules[\\/]/, code: /\bdefine\.amd\b/ },
    async handler(code, id) {
      const result = await transformWithOxc(code, id, {
        define: { define: 'undefined' },
      });
      return { code: result.code, map: result.map };
    },
  },
});

// Vitest's mock hoisting rewrites any module whose text matches its trigger,
// comments included, and breaks re-exported imports in the dist (#11337).
// Same pattern as @vitest/mocker's hoistMocks check.
const VITEST_MOCK_CALL =
  /\b(?:vi|vitest)\s*\.\s*(?:mock|unmock|hoisted|doMock|doUnmock)\s*\(/;
const noVitestMockTextInDist = (): Plugin => ({
  name: 'bai-no-vitest-mock-text-in-dist',
  apply: 'build',
  generateBundle(_options, bundle) {
    const offenders = Object.values(bundle).flatMap((output) => {
      if (output.type !== 'chunk' || !VITEST_MOCK_CALL.test(output.code)) {
        return [];
      }
      const modules = Object.entries(output.modules)
        .filter(([, mod]) => mod.code && VITEST_MOCK_CALL.test(mod.code))
        .map(([id]) => id);
      return [`${output.fileName} (${modules.join(', ') || 'unknown module'})`];
    });
    if (offenders.length > 0) {
      this.error(
        `dist contains text that triggers Vitest's mock hoisting (vi./vitest. mock, unmock, hoisted, doMock, doUnmock calls); reword it in the source module: ${offenders.join('; ')}`,
      );
    }
  },
});

export default defineConfig(({ mode }) => {
  const isDevMode = mode === 'development';
  // One entry per language module on top of the main entry: `ko_KR.ts` →
  // `dist/locale/ko_KR.js`, published as the `./locale/*` package export
  // the host's `bui-language.ts` imports (the antd-era `BAILocale` flow, now
  // carrying `astryxLocale` instead of `antdLocale` — FR-3511).
  const localeFiles = glob.sync('src/locale/*.ts', { cwd: __dirname });
  const entries: Record<string, string> = {
    'backend.ai-ui': resolve(__dirname, 'src/index.ts'),
    theme: resolve(__dirname, 'src/theme/index.ts'),
  };
  localeFiles.forEach((file) => {
    const name = basename(file, '.ts');
    if (name === 'index') return;
    entries[`locale/${name}`] = resolve(__dirname, file);
  });

  return {
    resolve: {
      alias: {
        // This is used to resolve the __generated__ directory for Relay
        // Since relay uses the directory './__generated__' internally, change this to src/__generated__.
        './__generated__': resolve(__dirname, 'src/__generated__'),
      },
    },
    css: {
      lightningcss: { exclude: Features.LightDark },
    },
    build: {
      lib: {
        entry: entries,
        formats: ['es'],
      },
      target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
      rolldownOptions: {
        plugins: [esmExternalRequirePlugin({ external: externalPatterns })],
        output: { comments: { legal: true } },
      },
      sourcemap: true,
      outDir: 'dist',
      emptyOutDir: !isDevMode,
    },
    plugins: [
      umdWithoutAmd(),
      noVitestMockTextInDist(),
      react({ compiler: { compilationMode: 'annotation' } }),
      relay({
        module: 'esmodule',
        codegen: !isDevMode,
      }),
      dts({
        include: ['src/**/*', 'vite-env.d.ts'],
        // `**/*.doc.ts` and `src/astryx-docs/**` are the Astryx CLI integration's
        // contributions — read by the CLI from source, never imported by the
        // library, so they have no business in the published types.
        exclude: [
          '**/*.{stories,test}.{ts,tsx}',
          '**/*.fixtures.{ts,tsx}',
          'src/locale/*.json',
          '**/*.doc.ts',
          'src/astryx-docs/**',
          'src/__test__/**',
        ],
        rollupTypes: false,
        insertTypesEntry: true,
        pathsToAliases: false,
        afterDiagnostic(diagnostics) {
          if (diagnostics.length > 0) {
            throw new Error(
              `vite-plugin-dts: ${diagnostics.length} declaration diagnostic(s)`,
            );
          }
        },
        compilerOptions: {
          preserveSymlinks: false,
          rootDir: 'src',
        },
      }),
      svgr(),
    ],
    server: {
      watch: {
        ignored: ['**/__generated__/**'],
      },
    },
  };
});
