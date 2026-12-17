import { resolveRepoContext } from '../repo-context.js';
import { clearSchemaCache, loadSchema, parseMarker } from './schema-sdl.js';
import { clearSchemaEntryCache, showSchemaEntry } from './schema-search.js';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const SDL = [
  'directive @deprecated(reason: String = "No longer supported") on FIELD_DEFINITION | ENUM_VALUE',
  'interface Node { id: ID! }',
  '"""Added in 26.4.0. Deprecated since 26.9.0. Use `NewThing` instead."""',
  'type OldThing implements Node {',
  '  id: ID!',
  '  """Added in 26.5.0."""',
  '  label: String',
  '  legacy: String @deprecated(reason: "Use label.")',
  '}',
  '"""Added in 26.4.0."""',
  'enum Kind {',
  '  A',
  '  B @deprecated(reason: "Use A.")',
  '}',
  'type Query { oldThing: OldThing }',
  '',
].join('\n');

/** A checkout skeleton holding a synthetic SDL. */
function syntheticContext() {
  const root = mkdtempSync(join(tmpdir(), 'bai-agent-sdl-'));
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({ name: 'backend.ai-webui', version: '27.1.0' }),
  );
  mkdirSync(join(root, 'data'));
  writeFileSync(join(root, 'data/schema.graphql'), SDL);
  mkdirSync(join(root, 'resources/i18n'), { recursive: true });
  mkdirSync(join(root, 'packages/backend.ai-webui-docs'), { recursive: true });
  return resolveRepoContext(root);
}

afterEach(() => {
  clearSchemaCache();
  clearSchemaEntryCache();
});

describe('parseMarker', () => {
  it('reads `Added in` and `Deprecated since` with the replacement note', () => {
    expect(
      parseMarker('Added in 26.4.0. Deprecated since 26.9.0. Use `New`.'),
    ).toEqual({
      addedIn: '26.4.0',
      deprecatedSince: '26.9.0',
      deprecatedNote: 'Use `New`.',
    });
  });

  it('reads one marker alone, and none from plain text', () => {
    expect(parseMarker('Added in 27.01.0. A session.')).toEqual({
      addedIn: '27.01.0',
    });
    expect(parseMarker('Deprecated since 26.9.0.')).toEqual({
      deprecatedSince: '26.9.0',
    });
    expect(parseMarker('Nothing to see.')).toEqual({});
  });
});

describe('a synthetic SDL with deprecations', () => {
  it('keeps the `@deprecated` reason of a field and an enum value', () => {
    const schema = loadSchema(syntheticContext());
    const thing = schema.byName.get('OldThing');
    expect(
      thing?.fields.find((field) => field.name === 'legacy')?.deprecationReason,
    ).toBe('Use label.');
    expect(
      thing?.fields.find((field) => field.name === 'label')?.deprecationReason,
    ).toBeUndefined();
    expect(
      schema.byName.get('Kind')?.values.find((value) => value.name === 'B')
        ?.deprecationReason,
    ).toBe('Use A.');
  });

  it('reports a deprecated type with the note that replaces it', () => {
    const data = showSchemaEntry(syntheticContext(), {
      id: 'OldThing',
      lang: 'en',
    });
    expect(data.deprecatedSince).toBe('26.9.0');
    expect(data.deprecatedNote).toContain('NewThing');
    expect(data.interfaces).toContain('Node');
  });

  it('lets a member keep its own marker and inherit the rest', () => {
    const context = syntheticContext();
    const own = showSchemaEntry(context, { id: 'OldThing.label', lang: 'en' });
    expect(own.markerSource).toBe('own');
    expect(own.addedIn).toBe('26.5.0');
    const inherited = showSchemaEntry(context, {
      id: 'OldThing.legacy',
      lang: 'en',
    });
    expect(inherited.markerSource).toBe('type');
    expect(inherited.addedIn).toBe('26.4.0');
  });
});
