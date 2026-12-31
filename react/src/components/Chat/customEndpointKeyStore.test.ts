/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getCustomEndpointHost, normalizeCustomEndpointURL } from './ChatModel';
import {
  clearCustomEndpointApiKey,
  copyCustomEndpointApiKey,
  getCustomEndpointApiKey,
  setCustomEndpointApiKey,
  useCustomEndpointApiKey,
} from './customEndpointKeyStore';
import { act, renderHook } from '@testing-library/react';

describe('customEndpointKeyStore', () => {
  afterEach(() => {
    clearCustomEndpointApiKey('/chat/a');
    clearCustomEndpointApiKey('/chat/b');
  });

  const URL_A = 'https://a.example.com';

  it('keeps keys per chat panel, not per endpoint', () => {
    setCustomEndpointApiKey('/chat/a', 'key-a', URL_A);
    setCustomEndpointApiKey('/chat/b', 'key-b', URL_A);
    expect(getCustomEndpointApiKey('/chat/a', URL_A)).toBe('key-a');
    expect(getCustomEndpointApiKey('/chat/b', URL_A)).toBe('key-b');
  });

  it('never writes the key to Web Storage', () => {
    sessionStorage.clear();
    localStorage.clear();
    setCustomEndpointApiKey('/chat/a', 'key-a', URL_A);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
  });

  it('clears a key', () => {
    setCustomEndpointApiKey('/chat/a', 'key-a', URL_A);
    clearCustomEndpointApiKey('/chat/a');
    expect(getCustomEndpointApiKey('/chat/a', URL_A)).toBeUndefined();
  });

  it('reads a key back only for the address it was entered for', () => {
    setCustomEndpointApiKey('/chat/a', 'key-a', 'https://a.example.com');
    expect(getCustomEndpointApiKey('/chat/a', 'https://a.example.com')).toBe(
      'key-a',
    );
    expect(
      getCustomEndpointApiKey('/chat/a', 'https://b.example.com'),
    ).toBeUndefined();
  });

  it('copies a key with its address to a cloned panel', () => {
    setCustomEndpointApiKey('/chat/a', 'key-a', 'https://a.example.com');
    copyCustomEndpointApiKey('/chat/a', '/chat/b');
    expect(getCustomEndpointApiKey('/chat/b', 'https://a.example.com')).toBe(
      'key-a',
    );
    expect(
      getCustomEndpointApiKey('/chat/b', 'https://b.example.com'),
    ).toBeUndefined();
  });

  it('notifies subscribed panels of their own key only', () => {
    const a = renderHook(() => useCustomEndpointApiKey('/chat/a', URL_A));
    const b = renderHook(() => useCustomEndpointApiKey('/chat/b', URL_A));
    act(() => setCustomEndpointApiKey('/chat/a', 'key-a', URL_A));
    expect(a.result.current).toBe('key-a');
    expect(b.result.current).toBeUndefined();
  });
});

describe('normalizeCustomEndpointURL', () => {
  it('accepts http(s) URLs and strips trailing slashes', () => {
    expect(normalizeCustomEndpointURL(' https://api.example.com/v1/ ')).toBe(
      'https://api.example.com/v1',
    );
    expect(normalizeCustomEndpointURL('http://10.0.0.5:8000')).toBe(
      'http://10.0.0.5:8000',
    );
  });

  it('rejects empty, relative and non-http values', () => {
    expect(normalizeCustomEndpointURL('')).toBeUndefined();
    expect(normalizeCustomEndpointURL('v1')).toBeUndefined();
    expect(normalizeCustomEndpointURL('ftp://x')).toBeUndefined();
  });

  it('reads the host for the selector label', () => {
    expect(getCustomEndpointHost('https://api.example.com/v1')).toBe(
      'api.example.com',
    );
    expect(getCustomEndpointHost(undefined)).toBeUndefined();
  });
});
