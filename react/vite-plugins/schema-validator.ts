/**
 * `import validate from '<path>.schema.json?validator'` resolves to the
 * schema's ajv validator, compiled to standalone code at build time, so no
 * `new Function` runs in the browser (CSP without 'unsafe-eval', #11864).
 */
import { Ajv } from 'ajv';
import { Ajv2020 } from 'ajv/dist/2020.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const QUERY = '?validator';

export const compileSchemaValidator = (schema: object): string => {
  const isDraft2020 = String(
    (schema as { $schema?: unknown }).$schema ?? '',
  ).includes('2020-12');
  const options = {
    allErrors: true,
    strict: false,
    code: { source: true, esm: true },
  } as const;
  const ajv = isDraft2020 ? new Ajv2020(options) : new Ajv(options);
  return standaloneCode(ajv, ajv.compile(schema));
};

export function schemaValidator(): Plugin {
  return {
    name: 'bai-schema-validator',
    enforce: 'pre',
    load: {
      filter: { id: /\.json\?validator$/ },
      handler(id) {
        const file = id.slice(0, -QUERY.length);
        this.addWatchFile(file);
        return compileSchemaValidator(JSON.parse(readFileSync(file, 'utf8')));
      },
    },
  };
}
