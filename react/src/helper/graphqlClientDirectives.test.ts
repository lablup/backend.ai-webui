/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { manipulateGraphQLQueryWithClientDirectives } from './graphql-transformer';
import {
  CLIENT_DIRECTIVE_PATTERN,
  transformQueryWithClientDirectives,
} from './graphqlClientDirectives';
import { parse, type DocumentNode } from 'graphql';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ARTIFACT_DIRS = [
  resolve(__dirname, '../__generated__'),
  resolve(__dirname, '../../../packages/backend.ai-ui/src/__generated__'),
];

// Every operation text Relay compiled, the way `request.text` carries it.
const operations = ARTIFACT_DIRS.flatMap((dir) =>
  readdirSync(dir)
    .filter((file) => file.endsWith('.graphql.ts'))
    .flatMap((file) =>
      [
        ...readFileSync(join(dir, file), 'utf8').matchAll(
          /^ {4}"text": ("(?:[^"\\]|\\.)*")/gm,
        ),
      ].map((match) => ({ file, text: JSON.parse(match[1]) as string })),
    ),
);

const withoutLocations = (document: DocumentNode) =>
  JSON.parse(
    JSON.stringify(document, (key, value) =>
      key === 'loc' ? undefined : value,
    ),
  );

describe('client-directive fast path', () => {
  const fastPath = operations.filter(
    ({ text }) => !CLIENT_DIRECTIVE_PATTERN.test(text),
  );

  it('finds the compiled operations of both Relay projects', () => {
    expect(operations.length).toBeGreaterThan(400);
    expect(fastPath.length).toBeGreaterThan(0);
    expect(fastPath.length).toBeLessThan(operations.length);
  });

  it('skips only operations the transformer leaves unchanged', () => {
    const changed = fastPath
      .filter(({ text }) => {
        // Without a client directive the version check is never consulted.
        const output = manipulateGraphQLQueryWithClientDirectives(
          text,
          {},
          () => {
            throw new Error('version check reached on the fast path');
          },
        );
        return (
          output !== text &&
          JSON.stringify(withoutLocations(parse(output))) !==
            JSON.stringify(withoutLocations(parse(text)))
        );
      })
      .map(({ file }) => file);
    expect(changed).toEqual([]);
  });

  it('never misses a directive the transformer would act on', () => {
    for (const { text } of operations) {
      if (CLIENT_DIRECTIVE_PATTERN.test(text)) continue;
      expect(text).not.toMatch(
        /@\s*(since|sinceMultiple|deprecatedSince|deprecatedSinceMultiple|skipOnClient)\b/,
      );
    }
  });

  it('returns a fast-path document as is, without loading the transformer', async () => {
    const { text } = fastPath[0];
    await expect(
      transformQueryWithClientDirectives(text, {}, () => true),
    ).resolves.toBe(text);
  });

  it('transforms a document that carries a client directive', async () => {
    const query = 'query Q { a b @since(version: "99.0.0") }';
    await expect(
      transformQueryWithClientDirectives(query, {}, () => true),
    ).resolves.not.toContain('b');
  });
});
