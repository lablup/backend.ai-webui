/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getErrorCode, parseForbiddenCode } from './forbiddenError';

describe('getErrorCode', () => {
  it('reads a REST error, a GraphQL error and a Relay error without data', () => {
    expect(getErrorCode({ error_code: 'a_create_forbidden' })).toBe(
      'a_create_forbidden',
    );
    expect(getErrorCode({ extensions: { code: 'b_create_forbidden' } })).toBe(
      'b_create_forbidden',
    );
    expect(
      getErrorCode({
        source: { errors: [{ extensions: { code: 'c_create_forbidden' } }] },
      }),
    ).toBe('c_create_forbidden');
    expect(getErrorCode(new Error('boom'))).toBeUndefined();
    expect(getErrorCode(undefined)).toBeUndefined();
  });
});

describe('parseForbiddenCode', () => {
  it('reads the target and the action of a refusal', () => {
    expect(parseForbiddenCode('image_create_forbidden')).toEqual({
      target: 'image',
      action: 'create',
    });
    expect(parseForbiddenCode('model-deployment_create_forbidden')).toEqual({
      target: 'model-deployment',
      action: 'create',
    });
  });

  it('is undefined for any other code', () => {
    expect(parseForbiddenCode('image_create_not-found')).toBeUndefined();
    expect(parseForbiddenCode(undefined)).toBeUndefined();
  });
});
