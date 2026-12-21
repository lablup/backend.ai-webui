/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSchemaCheck } from './useSchemaCheck';
import { renderHook } from '@testing-library/react';
import Ajv2020 from 'ajv/dist/2020';

const validate = new Ajv2020({ allErrors: true, strict: false }).compile({
  type: 'object',
  required: ['name'],
});

describe('useSchemaCheck', () => {
  it('passes a text it cannot check, and says it was skipped until a check runs', async () => {
    const { result } = renderHook(() => useSchemaCheck());
    expect(
      await result.current.check('{}', 'json', () =>
        Promise.reject(new Error('chunk load failed')),
      ),
    ).toEqual([]);
    expect(result.current.wasSkipped()).toBe(true);

    expect(
      await result.current.check('{}', 'json', async () => ({
        default: validate,
      })),
    ).toEqual([
      {
        kind: 'schema',
        message: "root: must have required property 'name'",
        line: undefined,
      },
    ]);
    expect(result.current.wasSkipped()).toBe(false);
  });
});
