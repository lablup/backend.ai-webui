/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import {
  checkRuntimeParamValue,
  formatExtraArgs,
  getExtraArgsEnvName,
  getRuntimeParamDocUrl,
  hasUnbalancedQuotes,
  matchRuntimeParams,
  mergeExtraArgsEnv,
  parseRuntimeArgs,
  parseStoredExtraArgs,
  shellQuote,
  splitExtraArgsEnv,
  unquoteArgValue,
} from './runtimeParameterArgs';
import { describe, expect, it } from 'vitest';

const param = (
  overrides: Partial<RuntimeVariantPresetDef> & { key: string },
): RuntimeVariantPresetDef => ({
  entityId: overrides.key,
  name: overrides.key.replace(/^-+/, ''),
  description: null,
  rank: 0,
  category: null,
  displayName: null,
  presetTarget: 'ARGS',
  valueType: 'STR',
  defaultValue: null,
  uiType: 'text_input',
  slider: null,
  number: null,
  choices: null,
  text: null,
  required: false,
  ...overrides,
});

describe('parseRuntimeArgs', () => {
  it('reads a flag with a space-separated or =-separated value', () => {
    expect(parseRuntimeArgs('--max-model-len 8192')).toEqual([
      { name: '--max-model-len', value: '8192' },
    ]);
    expect(parseRuntimeArgs('--max-model-len=8192')).toEqual([
      { name: '--max-model-len', value: '8192' },
    ]);
  });

  it('reads several arguments, flags without a value included', () => {
    expect(
      parseRuntimeArgs('--dtype half --enable-prefix-caching --port 8000'),
    ).toEqual([
      { name: '--dtype', value: 'half' },
      { name: '--enable-prefix-caching', value: '' },
      { name: '--port', value: '8000' },
    ]);
  });

  it('keeps a quoted value as typed and a negative number as a value', () => {
    expect(parseRuntimeArgs(`--chat-template '{"a": 1}' --seed -1`)).toEqual([
      { name: '--chat-template', value: `'{"a": 1}'` },
      { name: '--seed', value: '-1' },
    ]);
  });

  it('treats a backslash-newline from a copied command as whitespace', () => {
    expect(parseRuntimeArgs('--dtype half \\\n  --port 8000')).toEqual([
      { name: '--dtype', value: 'half' },
      { name: '--port', value: '8000' },
    ]);
  });

  it('reads a backslash before whitespace, or at the end, as a separator', () => {
    // A single-line input turns a pasted backslash-newline into this.
    expect(parseRuntimeArgs('--model Qwen3 \\  --port   8000 \\')).toEqual([
      { name: '--model', value: 'Qwen3' },
      { name: '--port', value: '8000' },
    ]);
  });

  it('keeps a backslash-escaped space inside its word, as shlex does', () => {
    expect(
      parseStoredExtraArgs('--served-model-name my\\ model --x 1'),
    ).toEqual([
      { name: '--served-model-name', value: 'my model' },
      { name: '--x', value: '1' },
    ]);
  });

  it('unescapes only a quote or a backslash inside double quotes', () => {
    expect(unquoteArgValue('"a\\$b \\"c\\" \\\\"')).toBe('a\\$b "c" \\');
  });

  it('starts an argument at a known env var name', () => {
    const knownNames = new Set(['HF_TOKEN']);
    expect(
      parseRuntimeArgs('HF_TOKEN=abc --dtype half', { knownNames }),
    ).toEqual([
      { name: 'HF_TOKEN', value: 'abc' },
      { name: '--dtype', value: 'half' },
    ]);
  });

  it('reads plain search text as no argument', () => {
    expect(parseRuntimeArgs('prefix cache')).toEqual([]);
  });
});

describe('parseStoredExtraArgs', () => {
  it('reads each flag with one plain value', () => {
    expect(
      parseStoredExtraArgs(
        `--api-server-count 4 --name 'abc 123' --chat-template='{"a": 1}' --headless`,
      ),
    ).toEqual([
      { name: '--api-server-count', value: '4' },
      { name: '--name', value: 'abc 123' },
      { name: '--chat-template', value: '{"a": 1}' },
      { name: '--headless', value: '' },
    ]);
  });

  it('keeps a further value, and a token before the first flag, as rows of their own', () => {
    expect(parseStoredExtraArgs('serve --lora-modules a=1 b=2')).toEqual([
      { name: 'serve', value: '' },
      { name: '--lora-modules', value: 'a=1' },
      { name: 'b=2', value: '' },
    ]);
  });
});

describe('formatExtraArgs', () => {
  it('round-trips a stored extra-args string', () => {
    const stored = `serve --api-server-count 4 --chat-template '{"a": 1}' --lora-modules a=1 b=2 --headless`;
    expect(formatExtraArgs(parseStoredExtraArgs(stored))).toBe(stored);
  });

  it('quotes a value with a space as one word', () => {
    expect(formatExtraArgs([{ name: '--new-custom', value: 'abc 123' }])).toBe(
      "--new-custom 'abc 123'",
    );
  });

  it('escapes quotes, dollars and backslashes inside a value', () => {
    const value = `it's "$HOME" \\n`;
    const formatted = formatExtraArgs([{ name: '--note', value }]);
    expect(formatted).toBe(`--note 'it'"'"'s "$HOME" \\n'`);
    expect(parseStoredExtraArgs(formatted)).toEqual([
      { name: '--note', value },
    ]);
  });

  it('drops rows without a name', () => {
    expect(
      formatExtraArgs([
        { name: ' ', value: 'x' },
        { name: '--a', value: ' 1 ' },
      ]),
    ).toBe('--a 1');
  });
});

describe('quoting', () => {
  it('reports an open quote', () => {
    expect(hasUnbalancedQuotes(`'{"a": 1}`)).toBe(true);
    expect(hasUnbalancedQuotes(`'{"a": 1}'`)).toBe(false);
    expect(hasUnbalancedQuotes(`it\\'s`)).toBe(false);
  });

  it('reads typed text as the plain value it stands for', () => {
    expect(unquoteArgValue(`"my model"`)).toBe('my model');
    expect(unquoteArgValue('half')).toBe('half');
    expect(unquoteArgValue(`'{"a": 1}'`)).toBe('{"a": 1}');
    expect(unquoteArgValue(`"say \\"hi\\""`)).toBe('say "hi"');
  });

  it('leaves a plain word alone and single-quotes anything else', () => {
    expect(shellQuote('Qwen/Qwen3-0.6B')).toBe('Qwen/Qwen3-0.6B');
    expect(shellQuote('abc 123')).toBe("'abc 123'");
    expect(shellQuote('')).toBe("''");
  });
});

describe('checkRuntimeParamValue', () => {
  const dtype = param({
    key: '--dtype',
    uiType: 'select',
    choices: {
      items: [
        { value: 'auto', label: 'auto' },
        { value: 'half', label: 'half' },
      ],
    },
  });
  const port = param({
    key: '--port',
    valueType: 'INT',
    uiType: 'number_input',
    number: { min: 1, max: 65535 },
  });
  const gpu = param({
    key: '--gpu-memory-utilization',
    valueType: 'FLOAT',
    uiType: 'slider',
    slider: { min: 0.1, max: 1, step: 0.05 },
  });
  const flag = param({
    key: '--enable-lora',
    valueType: 'FLAG',
    uiType: 'checkbox',
  });

  it('accepts a value the server defines, and an empty one', () => {
    expect(checkRuntimeParamValue(dtype, 'half')).toBeNull();
    expect(checkRuntimeParamValue(dtype, '')).toBeNull();
    expect(checkRuntimeParamValue(port, '8000')).toBeNull();
    expect(checkRuntimeParamValue(gpu, '0.85')).toBeNull();
    expect(checkRuntimeParamValue(flag, 'true')).toBeNull();
  });

  it('names what is off about a value outside the definition', () => {
    expect(checkRuntimeParamValue(dtype, '1234')).toEqual({
      kind: 'notAnOption',
      options: ['auto', 'half'],
    });
    expect(checkRuntimeParamValue(port, 'abc')).toEqual({ kind: 'notANumber' });
    expect(checkRuntimeParamValue(port, '1.5')).toEqual({
      kind: 'notAnInteger',
    });
    expect(checkRuntimeParamValue(port, '99999')).toEqual({
      kind: 'outOfRange',
      min: 1,
      max: 65535,
    });
    expect(checkRuntimeParamValue(gpu, '1.5')).toEqual({
      kind: 'outOfRange',
      min: 0.1,
      max: 1,
    });
    expect(checkRuntimeParamValue(flag, 'yes')).toEqual({
      kind: 'notABoolean',
    });
    expect(checkRuntimeParamValue(flag, '1')).toBeNull();
  });
});

describe('matchRuntimeParams', () => {
  const params = [
    param({
      key: '--enable-prompt-tokens-details',
      description: 'Report prompt token details (e.g. prefix cache hits).',
    }),
    param({ key: '--kv-cache-dtype', displayName: 'KV Cache DType' }),
    param({ key: '--max-model-len', displayName: 'Max Context Length' }),
  ];

  it('matches the flag name, with or without its dashes', () => {
    expect(matchRuntimeParams(params, '--max').map((p) => p.key)).toEqual([
      '--max-model-len',
    ]);
    expect(matchRuntimeParams(params, 'max-model').map((p) => p.key)).toEqual([
      '--max-model-len',
    ]);
  });

  it('matches the display name and the description, key matches first', () => {
    expect(matchRuntimeParams(params, 'cache').map((p) => p.key)).toEqual([
      '--kv-cache-dtype',
      '--enable-prompt-tokens-details',
    ]);
    expect(matchRuntimeParams(params, 'context').map((p) => p.key)).toEqual([
      '--max-model-len',
    ]);
  });

  it('returns every parameter for an empty query', () => {
    expect(matchRuntimeParams(params, ' ')).toHaveLength(3);
  });
});

describe('runtime capabilities', () => {
  it('names the extra-args env var of vLLM and SGLang only', () => {
    expect(getExtraArgsEnvName('vllm')).toBe('VLLM_EXTRA_ARGS');
    expect(getExtraArgsEnvName('sglang')).toBe('SGLANG_EXTRA_ARGS');
    expect(getExtraArgsEnvName('nim')).toBeUndefined();
    expect(getExtraArgsEnvName(undefined)).toBeUndefined();
  });

  it('links a vLLM flag to its own heading', () => {
    expect(getRuntimeParamDocUrl('vllm', '--max-model-len')).toBe(
      'https://docs.vllm.ai/en/latest/cli/serve/#-max-model-len',
    );
    expect(getRuntimeParamDocUrl('vllm', '--api-server-count')).toBe(
      'https://docs.vllm.ai/en/latest/cli/serve/#-api-server-count-asc',
    );
    expect(getRuntimeParamDocUrl('vllm', 'HF_TOKEN')).toBeUndefined();
    expect(getRuntimeParamDocUrl('sglang', '--dtype')).toBeUndefined();
  });
});

describe('extra-args env var', () => {
  const entries = [
    { name: 'HF_TOKEN', value: 'abc' },
    { name: 'VLLM_EXTRA_ARGS', value: '--api-server-count 4' },
  ];

  it('takes the variable out of the loaded env entries', () => {
    expect(splitExtraArgsEnv(entries, 'VLLM_EXTRA_ARGS')).toEqual({
      extraArgs: '--api-server-count 4',
      rest: [{ name: 'HF_TOKEN', value: 'abc' }],
    });
  });

  it('leaves the entries alone for a runtime without the variable', () => {
    expect(splitExtraArgsEnv(entries, undefined)).toEqual({
      extraArgs: undefined,
      rest: entries,
    });
    expect(splitExtraArgsEnv(entries, 'SGLANG_EXTRA_ARGS')).toEqual({
      extraArgs: undefined,
      rest: entries,
    });
  });

  it('sends the custom arguments in the variable', () => {
    expect(
      mergeExtraArgsEnv({ HF_TOKEN: 'abc' }, 'VLLM_EXTRA_ARGS', [
        { name: '--api-server-count', value: '4' },
        { name: '--headless', value: '' },
      ]),
    ).toEqual({
      HF_TOKEN: 'abc',
      VLLM_EXTRA_ARGS: '--api-server-count 4 --headless',
    });
  });

  it('appends them after a value entered by hand', () => {
    expect(
      mergeExtraArgsEnv({ VLLM_EXTRA_ARGS: ' --seed 1 ' }, 'VLLM_EXTRA_ARGS', [
        { name: '--headless', value: '' },
      ]),
    ).toEqual({ VLLM_EXTRA_ARGS: '--seed 1 --headless' });
  });

  it('changes nothing without custom arguments or without the variable', () => {
    const environ = { VLLM_EXTRA_ARGS: '--seed 1' };
    expect(mergeExtraArgsEnv(environ, 'VLLM_EXTRA_ARGS', [])).toEqual(environ);
    expect(
      mergeExtraArgsEnv(environ, undefined, [{ name: '--a', value: '1' }]),
    ).toEqual(environ);
  });
});
