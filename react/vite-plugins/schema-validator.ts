/**
 * `import validate from '<path>.schema.json?validator'` resolves to the
 * schema's ajv validator, compiled to standalone code at build time, so no
 * `new Function` runs in the browser (CSP without 'unsafe-eval', #11864).
 */
import { Ajv } from 'ajv';
import { Ajv2020 } from 'ajv/dist/2020.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const QUERY = '?validator';
const VIRTUAL_PREFIX = '\0bai-schema-validator:';
// The dev server skips import analysis for an id that ends in `.json`.
const VIRTUAL_SUFFIX = '.js';
const PLUGIN_FILE = fileURLToPath(import.meta.url);
const RUNTIME_IMPORT = /^ajv\/dist\/runtime\/[\w-]+\.js$/;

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
  return toEsModule(standaloneCode(ajv, ajv.compile(schema)));
};

// Even with `esm: true`, ajv 8.20 writes its runtime helpers (`maxLength`,
// `uniqueItems`, …) as `require("ajv/dist/runtime/<name>")`, which an ES
// module cannot run.
const RUNTIME_REQUIRE = /require\("(ajv\/dist\/runtime\/[\w-]+)"\)/g;

const toEsModule = (code: string): string => {
  const specifiers: string[] = [];
  const body = code.replace(RUNTIME_REQUIRE, (_match, specifier: string) => {
    if (!specifiers.includes(specifier)) specifiers.push(specifier);
    return `__ajvRuntime(__ajvRuntime${specifiers.indexOf(specifier)})`;
  });
  if (body.includes('require(')) {
    throw new Error(`An ajv validator still requires a module:\n${body}`);
  }
  if (specifiers.length === 0) return body;
  return [
    // `.js`: Node resolves no extension in an ES module's deep import.
    ...specifiers.map((s, i) => `import * as __ajvRuntime${i} from '${s}.js';`),
    // A bundler hands over `exports.default` as the default, Node the whole
    // `module.exports`; either way `.default` of the result is the helper.
    'const __ajvRuntime = (ns) => (ns.default?.__esModule ? ns.default : ns);',
    body,
  ].join('\n');
};

export function schemaValidator(): Plugin {
  return {
    name: 'bai-schema-validator',
    enforce: 'pre',
    resolveId: {
      filter: { id: [/\.json\?validator$/, RUNTIME_IMPORT] },
      async handler(source, importer) {
        if (source.endsWith(QUERY)) {
          const schema = await this.resolve(
            source.slice(0, -QUERY.length),
            importer,
            { skipSelf: true },
          );
          return schema && `${VIRTUAL_PREFIX}${schema.id}${VIRTUAL_SUFFIX}`;
        }
        // A validator sits at its schema's path under resources/, which sees
        // no node_modules with ajv in it. A bare id keeps the dev server's
        // dependency optimizer on the helper.
        if (!importer?.startsWith(VIRTUAL_PREFIX)) return null;
        return this.resolve(source, PLUGIN_FILE, { skipSelf: true });
      },
    },
    load: {
      filter: { id: /^\0bai-schema-validator:/ },
      handler(id) {
        const file = id.slice(VIRTUAL_PREFIX.length, -VIRTUAL_SUFFIX.length);
        this.addWatchFile(file);
        return compileSchemaValidator(JSON.parse(readFileSync(file, 'utf8')));
      },
    },
  };
}
