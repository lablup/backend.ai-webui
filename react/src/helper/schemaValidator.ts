/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ValidateFunction } from 'ajv';

export type SchemaTextFormat = 'json' | 'yaml' | 'toml';

export interface SchemaIssue {
  /** `syntax`: the text does not parse. `schema`: it parses but breaks the schema. */
  kind: 'syntax' | 'schema';
  message: string;
  /** 1-based; absent when the parser reports no position. */
  line?: number;
}

const escapeRegExp = (str: string) =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatPath = (instancePath: string) =>
  instancePath ? instancePath.replace(/^\//, '').replace(/\//g, '.') : 'root';

const KEY_LINE_PATTERN: Record<SchemaTextFormat, (key: string) => RegExp> = {
  json: (key) => new RegExp(`^\\s*"${key}"\\s*:`),
  yaml: (key) => new RegExp(`^\\s*${key}\\s*:`),
  toml: (key) => new RegExp(`^\\s*(?:${key}|"${key}"|'${key}')\\s*=`),
};

const findLineOfKey = (
  lines: string[],
  format: SchemaTextFormat,
  key: string,
): number | undefined => {
  const pattern = KEY_LINE_PATTERN[format](escapeRegExp(key));
  const index = lines.findIndex((line) => pattern.test(line));
  return index === -1 ? undefined : index + 1;
};

// Loaded outside the caller's try, so a failed chunk load is not a syntax issue.
const loadParser = async (
  format: SchemaTextFormat,
): Promise<(text: string) => unknown> => {
  if (format === 'yaml') return (await import('yaml')).parse;
  if (format === 'toml') return (await import('smol-toml')).parse;
  return JSON.parse;
};

const toSyntaxIssue = (error: unknown): SchemaIssue => {
  const message =
    error instanceof Error ? error.message.split('\n')[0] : String(error);
  if (error instanceof Error && 'linePos' in error) {
    // yaml
    const linePos = (error as { linePos?: [{ line: number }] }).linePos;
    return { kind: 'syntax', message, line: linePos?.[0]?.line };
  }
  if (error instanceof Error && 'line' in error) {
    // smol-toml
    return { kind: 'syntax', message, line: (error as { line: number }).line };
  }
  return { kind: 'syntax', message };
};

// Compiling costs more than a check, and a text is checked as it is typed.
const compiledSchemas = new WeakMap<object, Promise<ValidateFunction>>();

const compileSchema = (schema: object): Promise<ValidateFunction> => {
  const cached = compiledSchemas.get(schema);
  if (cached) return cached;
  const isDraft2020 = String(
    (schema as { $schema?: unknown }).$schema ?? '',
  ).includes('2020-12');
  const compiled = (isDraft2020 ? import('ajv/dist/2020') : import('ajv')).then(
    ({ default: Ajv }) =>
      new Ajv({ allErrors: true, strict: false }).compile(schema),
  );
  compiledSchemas.set(schema, compiled);
  compiled.catch(() => compiledSchemas.delete(schema));
  return compiled;
};

/** Parse `text` only. Resolves to its syntax issue, or an empty list. */
export const validateTextSyntax = async (
  text: string,
  format: SchemaTextFormat,
): Promise<SchemaIssue[]> => {
  const parse = await loadParser(format);
  try {
    parse(text);
    return [];
  } catch (error) {
    return [toSyntaxIssue(error)];
  }
};

/**
 * Parse `text` and check it against a JSON schema. Resolves to the issues
 * found; an empty list means the text is valid.
 */
export const validateTextAgainstSchema = async (
  text: string,
  format: SchemaTextFormat,
  schema: object,
): Promise<SchemaIssue[]> => {
  const parse = await loadParser(format);
  let parsed: unknown;
  try {
    parsed = parse(text);
  } catch (error) {
    return [toSyntaxIssue(error)];
  }
  const validate = await compileSchema(schema);
  if (validate(parsed)) return [];
  const lines = text.split('\n');
  // Approximate: the line of the first key of the path, not of the failing value.
  const lineOfKey = new Map<string, number | undefined>();
  return (validate.errors ?? []).map((error) => {
    const topKey = error.instancePath.split('/').filter(Boolean)[0];
    if (topKey !== undefined && !lineOfKey.has(topKey)) {
      lineOfKey.set(topKey, findLineOfKey(lines, format, topKey));
    }
    return {
      kind: 'schema',
      message: `${formatPath(error.instancePath)}: ${error.message ?? 'Schema validation error'}`,
      line: topKey === undefined ? undefined : lineOfKey.get(topKey),
    };
  });
};

// A stalled fetch fails after this, so a submit waiting on it goes on and
// unlocks its editor (ADR 0050, section 3).
const SCHEMA_FETCH_TIMEOUT_MS = 10_000;

const loadJsonSchema = async (url: string): Promise<object> => {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error(`Timed out loading schema from ${url}`)),
    SCHEMA_FETCH_TIMEOUT_MS,
  );
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(
        `Failed to load schema from ${url}: ${response.status} ${response.statusText}`,
      );
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const fetchedSchemas = new Map<string, Promise<object>>();

/**
 * Fetch a JSON schema served under `/resources`, once per URL. A fetch that
 * failed is not kept: the next call tries again.
 */
export const fetchJsonSchema = (url: string): Promise<object> => {
  const cached = fetchedSchemas.get(url);
  if (cached) return cached;
  const fetched = loadJsonSchema(url);
  fetchedSchemas.set(url, fetched);
  fetched.catch(() => fetchedSchemas.delete(url));
  return fetched;
};
