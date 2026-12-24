/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type RuntimeVariantPresetDef,
  buildRuntimeVariantPresetValues,
} from './useRuntimeParameterSchema';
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

describe('buildRuntimeVariantPresetValues', () => {
  it('removes the outer quotes of an argument and keeps an env value as typed', () => {
    const groups = [
      {
        category: 'general',
        params: [
          param({ key: '--chat-template' }),
          param({ key: '--served-model-name' }),
          param({ key: 'HF_TOKEN', presetTarget: 'ENV' }),
        ],
      },
    ];
    expect(
      buildRuntimeVariantPresetValues(
        groups,
        {
          '--chat-template': `'{"a": 1}'`,
          '--served-model-name': `'a' 'b'`,
          HF_TOKEN: `'abc'`,
        },
        new Set(['--chat-template', '--served-model-name', 'HF_TOKEN']),
      ),
    ).toEqual([
      { presetId: '--chat-template', value: '{"a": 1}' },
      { presetId: '--served-model-name', value: `'a' 'b'` },
      { presetId: 'HF_TOKEN', value: `'abc'` },
    ]);
  });

  it('sends an argument still equal to its stored value as stored', () => {
    const groups = [
      {
        category: 'general',
        params: [param({ key: '--a' }), param({ key: '--b' })],
      },
    ];
    const stored = `'{"a": 1}'`;
    expect(
      buildRuntimeVariantPresetValues(
        groups,
        { '--a': stored, '--b': `'{"b": 2}'` },
        new Set(['--a', '--b']),
        [
          { presetId: '--a', value: stored },
          { presetId: '--b', value: `'{"b": 1}'` },
        ],
      ),
    ).toEqual([
      { presetId: '--a', value: stored },
      { presetId: '--b', value: '{"b": 2}' },
    ]);
  });
});
