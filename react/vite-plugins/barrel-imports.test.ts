/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createBarrelRewriter } from './barrel-imports.js';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const packageWith = (sources: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), 'barrel-'));
  for (const [file, source] of Object.entries(sources)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), source);
  }
  return {
    root,
    rewriter: createBarrelRewriter({
      packageName: 'ui',
      entry: join(root, 'index.ts'),
    }),
  };
};

const SOURCES = {
  'index.ts': [
    "import './styles/base.css';",
    "export * from './components';",
    "export * from './hooks';",
    "export type * from './types';",
    "export type { Locale } from './locale';",
  ].join('\n'),
  'styles/base.css': '',
  'components/index.ts': [
    "export { default as Card } from './Card';",
    "export type { CardProps } from './Card';",
    "export { Row, Column as Col } from './Grid';",
    "export { Icon } from 'icons';",
  ].join('\n'),
  'components/Card.tsx': [
    "import { useThing } from '../hooks';",
    'export interface CardProps {}',
    'export default function Card() { return useThing(); }',
  ].join('\n'),
  'components/Grid.tsx':
    'export const Row = 1; export const Column = 2; export const Unused = 3;',
  'hooks/index.ts': "export * from './useThing';\nexport const VERSION = 1;",
  'hooks/useThing.ts': 'export const useThing = () => 1;',
  'types.ts': 'export interface Shape {}',
  'locale.ts': 'export type Locale = string;',
};

describe('createBarrelRewriter', () => {
  it('imports each name from the module that declares it', () => {
    const { root, rewriter } = packageWith(SOURCES);
    const output = rewriter.rewrite(
      "import { Card, Col, useThing } from 'ui';\nconst x = 1;",
      '/app/src/Page.tsx',
    );
    expect(output).toContain(
      `import { default as Card } from ${JSON.stringify(join(root, 'components/Card.tsx'))};`,
    );
    expect(output).toContain(
      `import { Column as Col } from ${JSON.stringify(join(root, 'components/Grid.tsx'))};`,
    );
    expect(output).toContain(
      `import { useThing as useThing } from ${JSON.stringify(join(root, 'hooks/useThing.ts'))};`,
    );
    expect(output).toContain(
      `import ${JSON.stringify(join(root, 'styles/base.css'))};`,
    );
    expect(output).not.toContain("from 'ui'");
  });

  it('leaves type names as a type-only import of the package', () => {
    const { rewriter } = packageWith(SOURCES);
    const output = rewriter.rewrite(
      "import { Card, CardProps, Shape, Locale, type Other } from 'ui';",
      '/app/src/Page.tsx',
    );
    expect(output).toContain(
      'import type { CardProps as CardProps, Shape as Shape, Locale as Locale, Other as Other } from "ui";',
    );
  });

  it('imports a name re-exported from another package from the re-exporting module', () => {
    const { root, rewriter } = packageWith(SOURCES);
    const output = rewriter.rewrite(
      "import { Icon } from 'ui';",
      '/app/src/Page.tsx',
    );
    expect(output).toContain(
      `import { Icon as Icon } from ${JSON.stringify(join(root, 'components/index.ts'))};`,
    );
  });

  it('rewrites re-exports', () => {
    const { root, rewriter } = packageWith(SOURCES);
    const output = rewriter.rewrite(
      "export { Row, type CardProps } from 'ui';",
      '/app/src/shim.ts',
    );
    expect(output).toContain(
      `export { Row as Row } from ${JSON.stringify(join(root, 'components/Grid.tsx'))};`,
    );
    expect(output).toContain(
      'export type { CardProps as CardProps } from "ui";',
    );
  });

  it("rewrites the package's imports of its own folder barrels", () => {
    const { root, rewriter } = packageWith(SOURCES);
    const output = rewriter.rewrite(
      SOURCES['components/Card.tsx'],
      join(root, 'components/Card.tsx'),
    );
    expect(output).toContain(
      `import { useThing as useThing } from ${JSON.stringify(join(root, 'hooks/useThing.ts'))};`,
    );
  });

  it('keeps the line count of the file', () => {
    const { rewriter } = packageWith(SOURCES);
    const code = "import {\n  Card,\n  Col,\n} from 'ui';\nconst marker = 1;";
    const output = rewriter.rewrite(code, '/app/src/Page.tsx')!;
    expect(output.split('\n')).toHaveLength(code.split('\n').length);
    expect(output.split('\n')[4]).toBe('const marker = 1;');
  });

  it('leaves an import alone when a name cannot be found', () => {
    const { rewriter } = packageWith(SOURCES);
    expect(
      rewriter.rewrite(
        "import { Card, Missing } from 'ui';",
        '/app/src/Page.tsx',
      ),
    ).toBeUndefined();
  });

  it('leaves namespace, default and other packages alone', () => {
    const { rewriter } = packageWith(SOURCES);
    const code =
      "import * as UI from 'ui';\nimport Default from 'ui';\nimport { a } from 'ui-other';";
    expect(rewriter.rewrite(code, '/app/src/Page.tsx')).toBeUndefined();
  });

  it('sees a name added to a module after it is invalidated', () => {
    const { root, rewriter } = packageWith(SOURCES);
    const code = "import { Added } from 'ui';";
    expect(rewriter.rewrite(code, '/app/src/Page.tsx')).toBeUndefined();

    writeFileSync(
      join(root, 'components/Grid.tsx'),
      'export const Row = 1; export const Added = 4;',
    );
    writeFileSync(
      join(root, 'components/index.ts'),
      SOURCES['components/index.ts'] + "\nexport { Added } from './Grid';",
    );
    rewriter.invalidate(join(root, 'components/Grid.tsx'));
    rewriter.invalidate(join(root, 'components/index.ts'));
    expect(rewriter.rewrite(code, '/app/src/Page.tsx')).toContain(
      `import { Added as Added } from ${JSON.stringify(join(root, 'components/Grid.tsx'))};`,
    );
  });

  it('follows a module moved behind the same specifier after a reset', () => {
    const { root, rewriter } = packageWith(SOURCES);
    const code = "import { Row } from 'ui';";
    expect(rewriter.rewrite(code, '/app/src/Page.tsx')).toContain(
      JSON.stringify(join(root, 'components/Grid.tsx')),
    );

    rmSync(join(root, 'components/Grid.tsx'));
    mkdirSync(join(root, 'components/Grid'));
    writeFileSync(
      join(root, 'components/Grid/index.tsx'),
      SOURCES['components/Grid.tsx'],
    );
    rewriter.reset();
    expect(rewriter.rewrite(code, '/app/src/Page.tsx')).toContain(
      `import { Row as Row } from ${JSON.stringify(join(root, 'components/Grid/index.tsx'))};`,
    );
  });

  it('leaves an import alone when its module can no longer be read', () => {
    const { root, rewriter } = packageWith(SOURCES);
    rmSync(join(root, 'hooks/useThing.ts'));
    expect(
      rewriter.rewrite("import { useThing } from 'ui';", '/app/src/Page.tsx'),
    ).toBeUndefined();
  });

  it('reports whether an edited module changed what it exports', () => {
    const { root, rewriter } = packageWith(SOURCES);
    rewriter.rewrite("import { Row } from 'ui';", '/app/src/Page.tsx');
    const grid = join(root, 'components/Grid.tsx');

    writeFileSync(grid, SOURCES['components/Grid.tsx'] + '\nconst local = 1;');
    expect(rewriter.invalidate(grid)).toBe(false);

    writeFileSync(grid, 'export const Row = 1;');
    expect(rewriter.invalidate(grid)).toBe(true);
    expect(rewriter.invalidate(join(root, 'never-read.ts'))).toBe(false);
  });

  it('treats a module saved with a syntax error as unchanged', () => {
    const { root, rewriter } = packageWith(SOURCES);
    rewriter.rewrite("import { Row } from 'ui';", '/app/src/Page.tsx');
    const grid = join(root, 'components/Grid.tsx');

    writeFileSync(grid, 'export const Row = {');
    expect(rewriter.invalidate(grid)).toBe(false);

    writeFileSync(grid, SOURCES['components/Grid.tsx']);
    expect(rewriter.invalidate(grid)).toBe(false);
    expect(
      rewriter.rewrite("import { Row } from 'ui';", '/app/src/Page.tsx'),
    ).toContain(JSON.stringify(grid));
  });
});
