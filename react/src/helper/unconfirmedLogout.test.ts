/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  clearUnconfirmedLogout,
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from './unconfirmedLogout';

const ENDPOINT = 'https://api.example.com';

describe('unconfirmedLogout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('records a logout per server, with or without a trailing slash', () => {
    markLogoutUnconfirmed(`${ENDPOINT}/`);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);
    expect(isLogoutUnconfirmed('https://other.example.com')).toBe(false);

    clearUnconfirmedLogout(ENDPOINT);
    expect(isLogoutUnconfirmed(`${ENDPOINT}/`)).toBe(false);
  });

  it('keeps the record in sessionStorage when localStorage is blocked', () => {
    vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    markLogoutUnconfirmed(ENDPOINT);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(true);

    clearUnconfirmedLogout(ENDPOINT);
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
  });

  it('throws nowhere when the browser blocks both storages', () => {
    const block = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(block);
    vi.spyOn(globalThis, 'sessionStorage', 'get').mockImplementation(block);

    expect(() => localStorage).toThrow();
    expect(() => markLogoutUnconfirmed(ENDPOINT)).not.toThrow();
    expect(isLogoutUnconfirmed(ENDPOINT)).toBe(false);
    expect(() => clearUnconfirmedLogout(ENDPOINT)).not.toThrow();
  });
});
