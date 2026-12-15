/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { normalizePath, parseAst, type Plugin } from 'vite';

type Target = { file: string; name: string } | 'type';

interface ExportTable {
  names: Map<string, Target | { from: string; name: string }>;
  stars: Array<{ from: string; isType: boolean }>;
  sideEffects: string[];
}

const CANDIDATES = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];
const BARREL_FILE = /\/index\.tsx?$/;
const EXPORTING_FILE = /\.tsx?$/;
const NEVER_EXPORTED =
  /\/__generated__\/|\.(?:test|spec|stories|doc)\.tsx?$|\.d\.ts$/;
const RESET_DELAY_MS = 100;

const nameOf = (node: { name?: string; value?: string }) =>
  (node.name ?? node.value) as string;

const langOf = (file: string) => (file.endsWith('x') ? 'tsx' : 'ts');

const signatureOf = (table: ExportTable) =>
  JSON.stringify([[...table.names], table.stars, table.sideEffects]);

interface BarrelOptions {
  packageName: string;
  entry: string;
}

const RELATIVE_IMPORT = /from\s*['"]\.{1,2}(?:\/[^'"]*)?['"]/;

export function createBarrelRewriter(options: BarrelOptions) {
  const { packageName } = options;
  const entry = normalizePath(options.entry);
  const packageRoot = dirname(entry) + '/';
  const files = new Map<string, string | undefined>();
  const tables = new Map<string, ExportTable>();
  const targets = new Map<string, Target | undefined>();
  const rewritten = new Set<string>();

  const resolveFile = (from: string, specifier: string) => {
    const base = normalizePath(resolve(dirname(from), specifier));
    if (!files.has(base))
      files.set(
        base,
        CANDIDATES.map((suffix) => base + suffix).find((candidate) =>
          statSync(candidate, { throwIfNoEntry: false })?.isFile(),
        ),
      );
    return files.get(base);
  };

  const tableOf = (file: string): ExportTable => {
    const cached = tables.get(file);
    if (cached) return cached;
    const table: ExportTable = { names: new Map(), stars: [], sideEffects: [] };
    let program;
    try {
      program = parseAst(readFileSync(file, 'utf-8'), { lang: langOf(file) });
    } catch {
      return table;
    }
    tables.set(file, table);
    for (const node of program.body as any[]) {
      if (node.type === 'ImportDeclaration') {
        if (node.specifiers.length === 0 && node.source.value.startsWith('.'))
          table.sideEffects.push(
            normalizePath(resolve(dirname(file), node.source.value)),
          );
      } else if (node.type === 'ExportAllDeclaration') {
        if (!node.exported && node.source.value.startsWith('.'))
          table.stars.push({
            from: node.source.value,
            isType: node.exportKind === 'type',
          });
      } else if (node.type === 'ExportDefaultDeclaration') {
        table.names.set('default', { file, name: 'default' });
      } else if (node.type === 'ExportNamedDeclaration') {
        const isTypeExport = node.exportKind === 'type';
        if (node.declaration) {
          const declaration = node.declaration;
          const isType =
            isTypeExport || /^TS(Interface|TypeAlias)/.test(declaration.type);
          const declared: Array<string | undefined> = declaration.declarations
            ? declaration.declarations.map((d: any) => d.id?.name)
            : [declaration.id?.name];
          for (const name of declared)
            if (name) table.names.set(name, isType ? 'type' : { file, name });
          continue;
        }
        const from: string | undefined = node.source?.value;
        for (const specifier of node.specifiers) {
          const exported = nameOf(specifier.exported);
          if (isTypeExport || specifier.exportKind === 'type')
            table.names.set(exported, 'type');
          else if (from?.startsWith('.'))
            table.names.set(exported, { from, name: nameOf(specifier.local) });
          else table.names.set(exported, { file, name: exported });
        }
      }
    }
    table.stars.sort((a, b) => Number(a.isType) - Number(b.isType));
    return table;
  };

  const find = (
    file: string,
    name: string,
    visited?: Set<string>,
  ): Target | undefined => {
    const key = `${file}\0${name}`;
    if (targets.has(key)) return targets.get(key);
    const seen = visited ?? new Set<string>();
    if (seen.has(key)) return undefined;
    seen.add(key);
    const table = tableOf(file);
    const own = table.names.get(name);
    let target: Target | undefined;
    if (own === 'type' || (own && 'file' in own)) {
      target = own;
    } else if (own) {
      const next = resolveFile(file, own.from);
      target = next
        ? (find(next, own.name, seen) ?? { file: next, name: own.name })
        : { file, name };
    } else if (name !== 'default') {
      for (const star of table.stars) {
        const next = resolveFile(file, star.from);
        const found = next && find(next, name, seen);
        if (found) {
          target = star.isType ? 'type' : found;
          break;
        }
      }
    }
    targets.set(key, target);
    return target;
  };

  const barrelOf = (file: string, source: string) => {
    if (source === packageName) return entry;
    if (!file.startsWith(packageRoot) || !source.startsWith('.'))
      return undefined;
    const resolved = resolveFile(file, source);
    return resolved && resolved !== file && BARREL_FILE.test(resolved)
      ? resolved
      : undefined;
  };

  return {
    rewritten,

    invalidate(file: string) {
      const before = tables.get(file);
      if (!before) return false;
      tables.delete(file);
      files.clear();
      targets.clear();
      const after = tableOf(file);
      if (!tables.has(file)) {
        tables.set(file, before);
        return false;
      }
      return signatureOf(before) !== signatureOf(after);
    },

    reset() {
      files.clear();
      tables.clear();
      targets.clear();
    },

    rewrite(code: string, file: string): string | undefined {
      const isInPackage = file.startsWith(packageRoot);
      if (
        isInPackage ? !RELATIVE_IMPORT.test(code) : !code.includes(packageName)
      )
        return undefined;
      let program;
      try {
        program = parseAst(code, { lang: langOf(file) });
      } catch {
        return undefined;
      }
      let output = code;
      nodes: for (const node of [...(program.body as any[])].reverse()) {
        const isImport = node.type === 'ImportDeclaration';
        const isReExport =
          node.type === 'ExportNamedDeclaration' && !!node.source;
        if (!isImport && !isReExport) continue;
        const source: string = node.source.value;
        const barrel = barrelOf(file, source);
        if (
          !barrel ||
          (node.importKind ?? node.exportKind) === 'type' ||
          node.specifiers.length === 0 ||
          node.specifiers.some(
            (s: any) =>
              s.type !== (isImport ? 'ImportSpecifier' : 'ExportSpecifier'),
          )
        )
          continue;
        const keyword = isImport ? 'import' : 'export';
        const byFile = new Map<string, string[]>();
        const types: string[] = [];
        for (const specifier of node.specifiers) {
          const imported = nameOf(
            isImport ? specifier.imported : specifier.local,
          );
          const local = nameOf(isImport ? specifier.local : specifier.exported);
          const target =
            (specifier.importKind ?? specifier.exportKind) === 'type'
              ? 'type'
              : find(barrel, imported);
          if (target === undefined) continue nodes;
          if (target === 'type') types.push(`${imported} as ${local}`);
          else {
            const names = byFile.get(target.file) ?? [];
            names.push(`${target.name} as ${local}`);
            byFile.set(target.file, names);
          }
        }
        const statements = tableOf(barrel).sideEffects.map(
          (sideEffect) => `import ${JSON.stringify(sideEffect)};`,
        );
        for (const [target, names] of byFile)
          statements.push(
            `${keyword} { ${names.join(', ')} } from ${JSON.stringify(target)};`,
          );
        if (types.length > 0)
          statements.push(
            `${keyword} type { ${types.join(', ')} } from ${JSON.stringify(source)};`,
          );
        const original = output.slice(node.start, node.end);
        const lineBreaks = '\n'.repeat(original.split('\n').length - 1);
        output =
          output.slice(0, node.start) +
          statements.join(' ') +
          lineBreaks +
          output.slice(node.end);
      }
      if (output === code) return undefined;
      rewritten.add(file);
      return output;
    },
  };
}

export function barrelImports(packageName: string): Plugin {
  let rewriter: ReturnType<typeof createBarrelRewriter> | undefined;
  let packageRoot = '';
  return {
    name: 'bai-barrel-imports',
    apply: 'serve',
    enforce: 'pre',
    async buildStart() {
      const resolved = await this.resolve(packageName);
      if (!resolved) return;
      const entry = normalizePath(resolved.id.split('?')[0]);
      packageRoot = dirname(entry) + '/';
      rewriter = createBarrelRewriter({ packageName, entry });
    },
    configureServer(server) {
      let pending: ReturnType<typeof setTimeout> | undefined;
      const resetOnMove = (path: string) => {
        const file = normalizePath(path);
        if (
          !rewriter ||
          !file.startsWith(packageRoot) ||
          !EXPORTING_FILE.test(file) ||
          NEVER_EXPORTED.test(file)
        )
          return;
        clearTimeout(pending);
        pending = setTimeout(() => {
          rewriter?.reset();
          server.moduleGraph.invalidateAll();
          server.ws.send({ type: 'full-reload' });
        }, RESET_DELAY_MS);
      };
      server.watcher.on('add', resetOnMove);
      server.watcher.on('unlink', resetOnMove);
    },
    handleHotUpdate({ file, modules, server }) {
      if (!rewriter?.invalidate(file)) return;
      const stale = [...rewriter.rewritten].flatMap((id) => [
        ...(server.moduleGraph.getModulesByFile(id) ?? []),
      ]);
      return [...new Set([...modules, ...stale])];
    },
    transform(code, id) {
      const file = id.split('?')[0];
      if (!rewriter || !/\.tsx?$/.test(file) || file.includes('/node_modules/'))
        return;
      const output = rewriter.rewrite(code, file);
      return output === undefined ? undefined : { code: output, map: null };
    },
  };
}
