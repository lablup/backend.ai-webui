/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isValidGatewayName } from './gatewayName';

describe('isValidGatewayName', () => {
  it.each(['a', 'apps-auth', 'apps.auth-1', 'a'.repeat(63)])(
    'accepts %s',
    (name) => {
      expect(isValidGatewayName(name)).toBe(true);
    },
  );

  it.each([
    '',
    'Apps',
    'apps_auth',
    'apps ',
    '-apps',
    'apps-',
    'apps..auth',
    'a'.repeat(64),
    Array(5).fill('a'.repeat(50)).join('.'),
  ])('rejects "%s"', (name) => {
    expect(isValidGatewayName(name)).toBe(false);
  });
});
