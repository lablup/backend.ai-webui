/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ESLint } from 'eslint';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const reactRoot = resolve(__dirname, '../..');

// `/admin` pages that may read the current project, with the reason.
const EXCEPTIONS: Record<string, string> = {
  DeploymentDetailPage:
    'ADR 0001: one page serves three consoles and passes null under /admin.',
  SessionDetailPage:
    'ADR 0001: one page serves three consoles and passes null under /admin.',
  UnknownRoutePage: 'The 404 fallback of every scope, not an admin screen.',
};

type RestrictedPattern = { group?: string[]; importNames?: string[] };

/** Page folders of the elements in the top-level `path: 'admin'` route. */
const adminPageFolders = () => {
  const source = ts.createSourceFile(
    'routes.tsx',
    readFileSync(resolve(reactRoot, 'src/routes.tsx'), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const pageFolderOf = (node: ts.Node): string | undefined => {
    if (ts.isStringLiteral(node)) {
      return /^\.\/pages\/([^/]+)\//.exec(node.text)?.[1];
    }
    return ts.forEachChild(node, pageFolderOf);
  };
  const isAdminRoute = (node: ts.Node) => {
    if (!ts.isObjectLiteralExpression(node)) return false;
    const properties = node.properties.map((property) =>
      property.getText(source),
    );
    return (
      properties.includes("path: 'admin'") &&
      properties.includes('element: <AdminScopeLayout />')
    );
  };

  // Component name -> page folder, from static imports and `React.lazy`.
  const components = new Map<string, string>();
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const name = statement.importClause?.name?.text;
      const folder = pageFolderOf(statement.moduleSpecifier);
      if (name && folder) components.set(name, folder);
    } else if (ts.isVariableStatement(statement)) {
      for (const { name, initializer } of statement.declarationList
        .declarations) {
        const folder = initializer && pageFolderOf(initializer);
        if (folder) components.set(name.getText(source), folder);
      }
    }
  }

  const folders = new Set<string>();
  const collect = (node: ts.Node) => {
    if (ts.isIdentifier(node)) {
      const folder = components.get(node.text);
      if (folder) folders.add(folder);
    }
    ts.forEachChild(node, collect);
  };
  const visit = (node: ts.Node) => {
    if (isAdminRoute(node)) collect(node);
    else ts.forEachChild(node, visit);
  };
  visit(source);
  return [...folders];
};

describe('the current-project lint of `/admin` pages', () => {
  it('covers every page except the listed ones', async () => {
    const eslint = new ESLint({ cwd: reactRoot });
    const isGuarded = async (folder: string) => {
      const config = await eslint.calculateConfigForFile(
        `src/pages/${folder}/${folder}.tsx`,
      );
      const [severity, { patterns }] = config?.rules?.[
        'no-restricted-imports'
      ] as unknown as [number, { patterns: RestrictedPattern[] }];
      const banned = patterns
        .filter((pattern) => pattern.group?.includes('**/useCurrentProject'))
        .flatMap((pattern) => pattern.importNames ?? []);
      return (
        severity === 2 &&
        banned.includes('useCurrentProjectValue') &&
        banned.includes('useCurrentScope')
      );
    };

    const unguarded: string[] = [];
    for (const folder of adminPageFolders()) {
      if (!(await isGuarded(folder))) unguarded.push(folder);
    }

    expect(unguarded.sort()).toEqual(Object.keys(EXCEPTIONS).sort());
  }, 60_000);
});
