/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { allowedAppLoginReturn } from './appLoginReturn';
import { describe, expect, it } from 'vitest';

const ENDPOINT = 'https://api.example.com:8443';
const CHECK = `${ENDPOINT}/api/v2/auth/app-login`;
const QUERY = 'host=app.example.com&state=abc&path=%2Flab%3Fx%3D1';
const ALLOWED = `${CHECK}?${QUERY}`;
const ofLength = (length: number) =>
  `${ALLOWED}${'a'.repeat(length - ALLOWED.length)}`;

describe('allowedAppLoginReturn', () => {
  it.each([
    ['the login check address', ALLOWED, ENDPOINT],
    ['an endpoint with a sub path', ALLOWED, `${ENDPOINT}/sub/`],
    ['2048 characters', ofLength(2048), ENDPOINT],
  ])('gives back %s as written', (_name, value, endpoint) => {
    expect(allowedAppLoginReturn(value, endpoint)).toBe(value);
  });

  it.each([
    ['no value', null],
    ['an empty value', ''],
    [
      'another origin',
      `https://evil.example.com:8443/api/v2/auth/app-login?${QUERY}`,
    ],
    ['another port', `https://api.example.com/api/v2/auth/app-login?${QUERY}`],
    ['http instead of https', ALLOWED.replace('https', 'http')],
    ['another path', `${ENDPOINT}/api/v2/auth/logout?${QUERY}`],
    ['a longer path', `${CHECK}/x?${QUERY}`],
    ['a path with ..', `${ENDPOINT}/api/v2/auth/x/../app-login?${QUERY}`],
    [
      'a path with encoded ..',
      `${ENDPOINT}/api/v2/auth/x/%2e%2e/app-login?${QUERY}`,
    ],
    ['javascript:', 'javascript:alert(1)'],
    ['a protocol-relative address', ALLOWED.replace('https:', '')],
    ['a relative address', `/api/v2/auth/app-login?${QUERY}`],
    ['a scheme without //', ALLOWED.replace('//', '')],
    ['user info', ALLOWED.replace('//', '//user:pw@')],
    ['empty user info', ALLOWED.replace('//', '//@')],
    ['a hash', `${ALLOWED}#x`],
    ['an empty hash', `${ALLOWED}#`],
    ['a backslash', `${ALLOWED}\\`],
    ['a line break', `${ALLOWED}\n`],
    ['a space', `${ALLOWED} `],
    ['a control character', `${ALLOWED}\u0001`],
    ['no query', CHECK],
    ['a missing name', `${CHECK}?host=a&state=b`],
    ['a repeated name', `${ALLOWED}&state=again`],
    ['another name', `${ALLOWED}&next=x`],
    ['2049 characters', ofLength(2049)],
  ])('refuses %s', (_name, value) => {
    expect(allowedAppLoginReturn(value, ENDPOINT)).toBeNull();
  });

  it('refuses every value while there is no endpoint', () => {
    expect(allowedAppLoginReturn(ALLOWED, '')).toBeNull();
  });
});
