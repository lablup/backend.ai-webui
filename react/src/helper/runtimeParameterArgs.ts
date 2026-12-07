/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import { tokenizeShellCommand } from './parseCliCommand';
import vllmServeDocAnchors from './vllmServeDocAnchors.json';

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

/** One argument: `value` is shell text exactly as typed, quotes included. */
export interface RuntimeArg {
  name: string;
  value: string;
}

const FLAG_RE = /^--?[A-Za-z][\w.-]*$/;

/**
 * Split on unquoted whitespace, keeping each token's quotes and escapes.
 * A backslash-newline (a copied multi-line command) counts as whitespace.
 */
export function tokenizeArgs(input: string): string[] {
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
      // A single-line input turns a pasted backslash-newline into
      // backslash-space; that, and a trailing backslash, is a separator.
      if (i + 1 >= text.length || /\s/.test(text[i + 1])) {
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

/** The value with its shell quoting removed, for a defined parameter. */
export function unquoteArgValue(raw: string): string {
  return tokenizeShellCommand(raw).join(' ');
}

/**
 * Group tokens into arguments. A token starts an argument when it is a flag
 * (`--name`, `-n`, `--name=value`) or one of `knownNames` (an env var key such
 * as `HF_TOKEN`, also as `HF_TOKEN=value`); the tokens after it are its value.
 * Tokens before the first argument are kept as value-less arguments only with
 * `keepPositional`, which a stored extra-args string needs to round-trip.
 */
export function parseRuntimeArgs(
  input: string,
  options: {
    knownNames?: ReadonlySet<string>;
    keepPositional?: boolean;
  } = {},
): RuntimeArg[] {
  const { knownNames, keepPositional = false } = options;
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
    } else if (keepPositional) {
      args.push({ name: token, values: [] });
    }
  }
  return args.map(({ name, values }) => ({ name, value: values.join(' ') }));
}

/** Join arguments back into the string the agent shell-splits. */
export function formatExtraArgs(args: ReadonlyArray<RuntimeArg>): string {
  return args
    .filter((arg) => arg.name.trim() !== '')
    .map((arg) => {
      const value = arg.value.trim();
      return value ? `${arg.name.trim()} ${value}` : arg.name.trim();
    })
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
    case 'FLAG':
      return value === 'true' || value === 'false'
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
