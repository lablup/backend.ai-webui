import { compileSchemaValidator } from './schema-validator';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Under node_modules, so Vitest leaves the import to Node's own ES modules.
const OUT_DIR = join(__dirname, '../node_modules/.cache/schema-validator-test');

describe('compileSchemaValidator', () => {
  it("emits an ES module that runs with ajv's runtime helpers", async () => {
    const code = compileSchemaValidator({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        name: { type: 'string', maxLength: 3 },
        tags: { type: 'array', uniqueItems: true },
        mode: { const: { kind: 'a' } },
      },
    });
    expect(code).not.toContain('require(');

    mkdirSync(OUT_DIR, { recursive: true });
    const file = join(OUT_DIR, 'runtime-helpers.mjs');
    writeFileSync(file, code);
    const { default: validate } = await import(
      /* @vite-ignore */ pathToFileURL(file).href
    );
    expect(validate({ name: 'abcd', tags: [1, 1], mode: { kind: 'b' } })).toBe(
      false,
    );
    expect(validate.errors).toHaveLength(3);
    expect(validate({ name: 'abc', tags: [1, 2], mode: { kind: 'a' } })).toBe(
      true,
    );
  });
});
