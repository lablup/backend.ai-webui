/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createI18nFetchBackend } from './i18nFetchBackend';
import type { ReadCallback } from 'i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

const read = (fetchImpl: typeof fetch) => {
  vi.stubGlobal('fetch', vi.fn(fetchImpl));
  const backend = createI18nFetchBackend('/resources/i18n/{{lng}}.json');
  return new Promise<Parameters<ReadCallback>>((resolve) => {
    backend.read!('ko', 'translation', (...args) => resolve(args));
  });
};

describe('createI18nFetchBackend', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fills the language into the load path and returns the parsed catalog', async () => {
    const [error, data] = await read(async (input) => {
      expect(input).toBe('/resources/i18n/ko.json');
      return new Response('{"a":"b"}', { status: 200 });
    });
    expect(error).toBeNull();
    expect(data).toEqual({ a: 'b' });
  });

  it('asks i18next to retry a 5xx', async () => {
    const [error, retry] = await read(
      async () => new Response('', { status: 503 }),
    );
    expect(error).toMatch(/status code: 503/);
    expect(retry).toBe(true);
  });

  it('does not retry a 4xx', async () => {
    const [error, retry] = await read(
      async () => new Response('', { status: 404 }),
    );
    expect(error).toMatch(/status code: 404/);
    expect(retry).toBe(false);
  });

  it('retries a network failure', async () => {
    const [error, retry] = await read(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(error).toMatch(/Failed to fetch/);
    expect(retry).toBe(true);
  });

  it('does not retry a body that is not JSON', async () => {
    const [error, retry] = await read(
      async () => new Response('<html>', { status: 200 }),
    );
    expect(error).toMatch(/failed parsing/);
    expect(retry).toBe(false);
  });
});
