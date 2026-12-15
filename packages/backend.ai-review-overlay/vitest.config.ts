import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    testTimeout: 15_000,
    setupFiles: ['./setupTests.ts'],
    include: ['**/*.{test,spec}.ts'],
    exclude: ['**/node_modules/**'],
    // ui-common's components import their `.css`, which Node cannot load externalized.
    server: { deps: { inline: [/@lablup\/ui-common/] } },
  },
});
