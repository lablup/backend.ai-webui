/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { holdsDomainAdmin } from './useIsDomainAdmin';
import { describe, expect, it } from 'vitest';

describe('holdsDomainAdmin', () => {
  it('is true when the domain scope answers a permission bit', () => {
    expect(
      holdsDomainAdmin({
        ok: true,
        value: { items: [{ permissions: ['UPDATE'] }] },
      } as never),
    ).toBe(true);
  });

  it('is false when no bit is held', () => {
    expect(
      holdsDomainAdmin({
        ok: true,
        value: { items: [{ permissions: [] }] },
      } as never),
    ).toBe(false);
  });

  it('is false when the query failed or has no result', () => {
    expect(
      holdsDomainAdmin({ ok: false, errors: [new Error('x')] } as never),
    ).toBe(false);
    expect(holdsDomainAdmin(undefined)).toBe(false);
  });
});
