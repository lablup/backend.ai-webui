/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  buildModelDefinitionJson,
  entriesToJson,
  jsonToEntries,
  parseModelDefinition,
  toSlotQuantity,
} from './deploymentRevisionJson';
import { describe, expect, it } from 'vitest';

describe('jsonToEntries / entriesToJson', () => {
  it('reads a JSON object as name/value entries', () => {
    expect(jsonToEntries({ A: '1', B: 2, C: null })).toEqual([
      { name: 'A', value: '1' },
      { name: 'B', value: '2' },
      { name: 'C', value: '' },
    ]);
  });

  it('gives no entries for a value that is not an object', () => {
    expect(jsonToEntries(null)).toEqual([]);
    expect(jsonToEntries(undefined)).toEqual([]);
    expect(jsonToEntries(['a'])).toEqual([]);
    expect(jsonToEntries('text')).toEqual([]);
  });

  it('writes entries as an object, skips empty names and lets a later name win', () => {
    expect(
      entriesToJson([
        { name: 'A', value: '1' },
        { name: '', value: 'x' },
        null,
        { name: 'A', value: '2' },
      ]),
    ).toEqual({ A: '2' });
  });
});

describe('parseModelDefinition', () => {
  it('reads snake_case keys as camelCase', () => {
    const models = parseModelDefinition({
      models: [
        {
          name: 'model',
          model_path: '/models',
          service: {
            start_command: 'vllm serve /models',
            shell: '/bin/bash',
            port: 8000,
            pre_start_actions: [{ action: 'run_command', args: { a: 1 } }],
            health_check: {
              enable: true,
              path: '/health',
              max_retries: 5,
              initial_delay: 30,
            },
          },
          metadata: { title: 'T', framework: ['pytorch'] },
        },
      ],
    });
    expect(models).toHaveLength(1);
    expect(models[0].modelPath).toBe('/models');
    expect(models[0].service).toMatchObject({
      command: 'vllm serve /models',
      shell: '/bin/bash',
      port: 8000,
      preStartActions: [{ action: 'run_command', args: { a: 1 } }],
      healthCheck: {
        enable: true,
        path: '/health',
        maxRetries: 5,
        initialDelay: 30,
      },
    });
    expect(models[0].metadata?.framework).toEqual(['pytorch']);
  });

  it('keeps a token list command apart from a string command', () => {
    const [model] = parseModelDefinition({
      models: [{ service: { start_command: ['a', 'b'] } }],
    });
    expect(model.service?.command).toBeUndefined();
    expect(model.service?.startCommand).toEqual(['a', 'b']);
  });

  it('gives no models for a value without a models list', () => {
    expect(parseModelDefinition(null)).toEqual([]);
    expect(parseModelDefinition({})).toEqual([]);
    expect(parseModelDefinition({ models: 'x' })).toEqual([]);
  });
});

describe('buildModelDefinitionJson', () => {
  it('writes snake_case keys, leaves out keys with no value and keeps a null shell', () => {
    expect(
      buildModelDefinitionJson([
        {
          name: 'model',
          modelPath: '/models',
          service: {
            startCommand: 'run',
            shell: null,
            port: 8000,
            preStartActions: [],
            healthCheck: { enable: true, maxRetries: 3 },
          },
        },
      ]),
    ).toEqual({
      models: [
        {
          name: 'model',
          model_path: '/models',
          service: {
            start_command: 'run',
            shell: null,
            port: 8000,
            health_check: { enable: true, max_retries: 3 },
          },
        },
      ],
    });
  });

  it('leaves the shell out when it is undefined', () => {
    const [model] = buildModelDefinitionJson([
      { service: { startCommand: 'run' } },
    ]).models;
    expect(model.service).toEqual({ start_command: 'run' });
  });

  it('round-trips through parseModelDefinition', () => {
    const json = buildModelDefinitionJson([
      {
        service: {
          startCommand: 'run',
          shell: '/bin/sh',
          preStartActions: [{ action: 'a', args: {} }],
          healthCheck: { enable: false },
        },
      },
    ]);
    const [model] = parseModelDefinition(json);
    expect(model.service?.command).toBe('run');
    expect(model.service?.shell).toBe('/bin/sh');
    expect(model.service?.preStartActions).toEqual([{ action: 'a', args: {} }]);
    expect(model.service?.healthCheck).toEqual({ enable: false });
  });
});

describe('toSlotQuantity', () => {
  it('passes plain numbers through', () => {
    expect(toSlotQuantity('4')).toBe('4');
    expect(toSlotQuantity(0.5)).toBe('0.5');
  });

  it('converts a size with a unit to bytes', () => {
    expect(toSlotQuantity('1g')).toBe(String(1024 ** 3));
    expect(toSlotQuantity('16g')).toBe(String(16 * 1024 ** 3));
  });
});
