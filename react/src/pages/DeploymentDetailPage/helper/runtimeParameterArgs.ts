/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import vllmServeDocAnchors from '../../../helper/vllmServeDocAnchors.json';
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';

/**
 * Runtimes whose agent appends an env var's content to the start command
 * (lablup/backend.ai#12191), which is how arguments the server does not define
 * reach the runtime.
 */
const EXTRA_ARGS_ENV_BY_RUNTIME: Record<string, string> = {
  vllm: 'VLLM_EXTRA_ARGS',
  sglang: 'SGLANG_EXTRA_ARGS',
};

/** The env var carrying custom arguments, or undefined when the runtime has none. */
export const getExtraArgsEnvName = (
  runtimeVariant: string | undefined,
): string | undefined =>
  runtimeVariant ? EXTRA_ARGS_ENV_BY_RUNTIME[runtimeVariant] : undefined;

/** One argument: its flag (or env var name) and its value as typed, quotes included. */
export interface RuntimeArg {
  name: string;
  value: string;
}

const FLAG_RE = /^--?[A-Za-z][\w.-]*$/;

/**
 * Split on unquoted whitespace, keeping each token's quotes and escapes.
 * A backslash-newline (a copied multi-line command) counts as whitespace.
 */
function tokenizeArgs(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  const text = input.replace(/\\\r?\n/g, ' ');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        current += text[++i];
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '\\') {
      // A lone backslash (a pasted backslash-newline flattened by a one-line
      // input) or a trailing one is a separator; `my\ model` stays one word.
      if (i + 1 >= text.length || (current === '' && /\s/.test(text[i + 1]))) {
        if (current) tokens.push(current);
        current = '';
      } else {
        current += ch + text[++i];
      }
    } else if (/\s/.test(ch)) {
      if (current) tokens.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

/** True when a quote is left open, which the agent's `shlex.split` rejects. */
export function hasUnbalancedQuotes(input: string): boolean {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === '\\' && quote === '"') i++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '\\') {
      i++;
    }
  }
  return quote !== null;
}

/**
 * What in an argument's typed value the agent's `shlex.split` cannot read
 * (an error), or likely reads differently than meant (a warning).
 */
export type ArgSyntaxIssue =
  'unclosedQuote' | 'trailingBackslash' | 'unquotedJson';

export function checkArgSyntax(value: string): ArgSyntaxIssue | null {
  const text = value.trim();
  if (hasUnbalancedQuotes(text)) return 'unclosedQuote';
  // An even run of backslashes is escaped pairs; an odd one escapes nothing.
  if ((text.match(/\\+$/)?.[0].length ?? 0) % 2 === 1) {
    return 'trailingBackslash';
  }
  // Unquoted, the shell strips JSON's own quotes and splits it at spaces.
  if (tokenizeArgs(text).some((token) => /^[{[]/.test(token))) {
    return 'unquotedJson';
  }
  return null;
}

/** An issue the agent cannot get past, so the form must not submit. */
export const isBlockingArgSyntaxIssue = (
  issue: ArgSyntaxIssue | null,
): boolean => issue === 'unclosedQuote' || issue === 'trailingBackslash';

/**
 * The text without the one pair of quotes around all of it, or as it is when
 * it is not a single quoted word (`'a' 'b'` stays as typed).
 */
export function stripOuterQuotes(value: string): string {
  const text = value.trim();
  const quote = text[0];
  if (text.length < 2 || (quote !== "'" && quote !== '"')) return value;
  for (let i = 1; i < text.length; i++) {
    if (quote === '"' && text[i] === '\\') {
      i++;
    } else if (text[i] === quote) {
      return i === text.length - 1 ? text.slice(1, -1) : value;
    }
  }
  return value;
}

/**
 * True when a defined argument row delivers this text as a terminal would:
 * one bare word, or one word wholly inside a pair of quotes with no escape.
 * Any other text needs the agent's shell split, which custom arguments get.
 */
export function isSingleLiteralValue(value: string): boolean {
  const text = value.trim();
  if (tokenizeArgs(text).length > 1) return false;
  const inner = stripOuterQuotes(text);
  if (inner === text) return !/['"\\]/.test(text);
  return text[0] === "'" || !inner.includes('\\');
}

/** True when an env var value is wrapped in a pair of quotes, which it keeps. */
export function isQuotedEnvValue(value: string): boolean {
  const text = value.trim();
  return (
    text.length >= 2 &&
    (text[0] === "'" || text[0] === '"') &&
    text[text.length - 1] === text[0]
  );
}

/**
 * Group tokens into arguments. A token starts an argument when it is a flag
 * (`--name`, `-n`, `--name=value`) or one of `knownNames` (an env var key such
 * as `HF_TOKEN`, also as `HF_TOKEN=value`); the tokens after it are its value,
 * kept as typed. Tokens before the first argument are search text and dropped.
 */
export function parseRuntimeArgs(
  input: string,
  options: { knownNames?: ReadonlySet<string> } = {},
): RuntimeArg[] {
  const { knownNames } = options;
  const args: Array<{ name: string; values: string[] }> = [];
  let seenNamed = false;
  for (const token of tokenizeArgs(input)) {
    const eq = token.indexOf('=');
    const head = eq > 0 ? token.slice(0, eq) : token;
    const isNumber = token !== '' && Number.isFinite(Number(token));
    const startsArg =
      !isNumber && (FLAG_RE.test(head) || (knownNames?.has(head) ?? false));
    if (startsArg) {
      seenNamed = true;
      args.push({ name: head, values: eq > 0 ? [token.slice(eq + 1)] : [] });
    } else if (seenNamed) {
      args[args.length - 1].values.push(token);
    }
  }
  return args.map(({ name, values }) => ({ name, value: values.join(' ') }));
}

/**
 * A stored extra-args string as rows, values as stored. A flag takes every
 * token up to the next flag; a token before the first flag is a value-less
 * row of its own, so `formatExtraArgs` gives the same arguments back.
 */
export function parseStoredExtraArgs(input: string): RuntimeArg[] {
  const args: RuntimeArg[] = [];
  let hasFlag = false;
  for (const token of tokenizeArgs(input)) {
    const eq = token.indexOf('=');
    const head = eq > 0 ? token.slice(0, eq) : token;
    const isNumber = Number.isFinite(Number(token));
    if (!isNumber && FLAG_RE.test(head)) {
      args.push({ name: head, value: eq > 0 ? token.slice(eq + 1) : '' });
      hasFlag = true;
    } else if (hasFlag) {
      const last = args[args.length - 1];
      last.value = last.value ? `${last.value} ${token}` : token;
    } else {
      args.push({ name: token, value: '' });
    }
  }
  return args;
}

/** Arguments as the string the agent shell-splits, each value as typed. */
export function formatExtraArgs(args: ReadonlyArray<RuntimeArg>): string {
  return args
    .filter((arg) => arg.name.trim() !== '')
    .map((arg) => [arg.name.trim(), arg.value.trim()].filter(Boolean).join(' '))
    .join(' ');
}

/**
 * Take the runtime's extra-args variable out of a revision's env entries, so
 * it is shown as custom argument rows instead of an environment variable.
 */
export function splitExtraArgsEnv<T extends { name: string; value: string }>(
  entries: ReadonlyArray<T>,
  envName: string | undefined,
): { extraArgs: string | undefined; rest: T[] } {
  if (!envName) return { extraArgs: undefined, rest: [...entries] };
  return {
    extraArgs: entries.find((entry) => entry.name === envName)?.value,
    rest: entries.filter((entry) => entry.name !== envName),
  };
}

/**
 * The env record to submit: custom arguments go into the runtime's extra-args
 * variable, after anything the user put in that variable by hand.
 */
export function mergeExtraArgsEnv(
  environ: Readonly<Record<string, string>>,
  envName: string | undefined,
  args: ReadonlyArray<RuntimeArg>,
): Record<string, string> {
  const customArgs = envName ? formatExtraArgs(args) : '';
  if (!envName || !customArgs) return { ...environ };
  return {
    ...environ,
    [envName]: [environ[envName]?.trim(), customArgs].filter(Boolean).join(' '),
  };
}

export type RuntimeParamValueIssue =
  | { kind: 'notAnOption'; options: string[] }
  | { kind: 'notANumber' }
  | { kind: 'notAnInteger' }
  | { kind: 'notABoolean' }
  | { kind: 'outOfRange'; min: number | null; max: number | null };

const numericBounds = (
  param: RuntimeVariantPresetDef,
): { min: number | null; max: number | null } => {
  if (param.uiType === 'slider' && param.slider) {
    return { min: param.slider.min, max: param.slider.max };
  }
  return { min: param.number?.min ?? null, max: param.number?.max ?? null };
};

/**
 * What is off about a value compared with the server's definition, or null
 * when it fits. Such a value is still sent as typed; this only drives a warning.
 */
export function checkRuntimeParamValue(
  param: RuntimeVariantPresetDef,
  value: string,
): RuntimeParamValueIssue | null {
  if (value === '') return null;
  switch (param.valueType) {
    case 'BOOL':
      return value === 'true' || value === 'false'
        ? null
        : { kind: 'notABoolean' };
    case 'FLAG':
      // The manager passes a flag for `true` or `1` and drops it otherwise.
      return ['true', 'false', '1', '0'].includes(value)
        ? null
        : { kind: 'notABoolean' };
    case 'INT':
    case 'FLOAT': {
      const n = Number(value);
      if (value.trim() === '' || !Number.isFinite(n)) {
        return { kind: 'notANumber' };
      }
      if (param.valueType === 'INT' && !Number.isInteger(n)) {
        return { kind: 'notAnInteger' };
      }
      const { min, max } = numericBounds(param);
      if ((min !== null && n < min) || (max !== null && n > max)) {
        return { kind: 'outOfRange', min, max };
      }
      break;
    }
    default:
      break;
  }
  const options = param.choices?.items.map((item) => item.value) ?? [];
  if (
    param.uiType === 'select' &&
    options.length > 0 &&
    !options.includes(value)
  ) {
    return { kind: 'notAnOption', options };
  }
  return null;
}

/**
 * Defined parameters matching a query on key, names, description or category,
 * with key matches first so `--max` lists `--max-model-len` before a parameter
 * that only mentions it.
 */
export function matchRuntimeParams(
  params: ReadonlyArray<RuntimeVariantPresetDef>,
  query: string,
): RuntimeVariantPresetDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...params];
  const rank = (param: RuntimeVariantPresetDef): number => {
    const key = param.key.toLowerCase();
    if (key === q) return 0;
    if (key.startsWith(q) || key.replace(/^-+/, '').startsWith(q)) return 1;
    if (key.includes(q)) return 2;
    const haystack = [
      param.name,
      param.displayName,
      param.description,
      param.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q) ? 3 : -1;
  };
  return params
    .map((param, index) => ({ param, index, rank: rank(param) }))
    .filter((entry) => entry.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.param);
}

const VLLM_SERVE_DOCS = 'https://docs.vllm.ai/en/latest/cli/serve/';

/**
 * The page section documenting one flag, for runtimes whose reference has a
 * heading per flag. vLLM's heading id is `-<name>` except the flags listed in
 * `vllmServeDocAnchors.json` (rebuild: `react/scripts/build-vllm-doc-anchors.mjs`).
 */
export function getRuntimeParamDocUrl(
  runtimeVariant: string | undefined,
  name: string,
): string | undefined {
  if (runtimeVariant !== 'vllm' || !name.startsWith('--')) return undefined;
  const anchor =
    (vllmServeDocAnchors as Record<string, string>)[name] ?? name.slice(1);
  return `${VLLM_SERVE_DOCS}#${anchor}`;
}
