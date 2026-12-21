/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toHttpUrl } from './httpUrl';
import { describe, expect, it } from 'vitest';

describe('toHttpUrl', () => {
  it('keeps an http and an https address', () => {
    expect(toHttpUrl('https://idp.example.com/logout?x=1')).toBe(
      'https://idp.example.com/logout?x=1',
    );
    expect(toHttpUrl('http://idp.example.com/')).toBe(
      'http://idp.example.com/',
    );
  });

  it('resolves a relative address against the page', () => {
    expect(toHttpUrl('/signed-out')).toBe(
      new URL('/signed-out', window.location.href).toString(),
    );
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,<script>1</script>',
    'file:///etc/passwd',
    'ftp://example.com/',
    'http://',
    '',
    null,
    undefined,
  ])('rejects %s', (value) => {
    expect(toHttpUrl(value)).toBeNull();
  });
});
