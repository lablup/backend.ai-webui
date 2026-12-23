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
  // `key = …`, `[key]` or `[key.sub]`
  toml: (key) =>
    new RegExp(`^\\s*(?:\\[\\s*)?(?:${key}|"${key}"|'${key}')\\s*[=.\\]]`),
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

const parseText = async (
  text: string,
  format: SchemaTextFormat,
): Promise<unknown> => {
  if (format === 'yaml') return (await import('yaml')).parse(text);
  if (format === 'toml') return (await import('smol-toml')).parse(text);
  return JSON.parse(text);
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

/**
 * Parse `text` and check it with a validator from a `*.schema.json?validator`
 * import. Resolves to the issues found; an empty list means the text is valid.
 */
export const validateTextAgainstSchema = async (
  text: string,
  format: SchemaTextFormat,
  validate: ValidateFunction,
): Promise<SchemaIssue[]> => {
  let parsed: unknown;
  try {
    parsed = await parseText(text, format);
  } catch (error) {
    return [toSyntaxIssue(error)];
  }
  if (validate(parsed)) return [];
  const lines = text.split('\n');
  // Approximate: the line of the first key of the path, not of the failing value.
  const lineOfKey = new Map<string, number | undefined>();
  return (validate.errors ?? []).map((error) => {
    const unknownKey: string | undefined =
      error.keyword === 'additionalProperties'
        ? error.params.additionalProperty
        : undefined;
    const topKey =
      error.instancePath.split('/').filter(Boolean)[0] ?? unknownKey;
    if (topKey !== undefined && !lineOfKey.has(topKey)) {
      lineOfKey.set(topKey, findLineOfKey(lines, format, topKey));
    }
    return {
      kind: 'schema',
      message: `${formatPath(error.instancePath)}: ${error.message ?? 'Schema validation error'}${unknownKey === undefined ? '' : ` ('${unknownKey}')`}`,
      line: topKey === undefined ? undefined : lineOfKey.get(topKey),
    };
  });
};

// A stalled chunk load fails after this, so a submit waiting on it goes on and
// unlocks its editor (ADR 0050, section 3).
const VALIDATOR_LOAD_TIMEOUT_MS = 10_000;

/** Load a `*.schema.json?validator` chunk, failing when it takes over 10 s. */
export const loadSchemaValidator = async (
  load: () => Promise<{ default: ValidateFunction }>,
): Promise<ValidateFunction> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error('Timed out loading the schema validator')),
      VALIDATOR_LOAD_TIMEOUT_MS,
    );
  });
  try {
    return (await Promise.race([load(), timeout])).default;
  } finally {
    clearTimeout(timer);
  }
};
