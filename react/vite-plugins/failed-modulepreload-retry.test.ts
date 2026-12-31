/**
 * The inline script in the root `index.html` asks once more for a modulepreload
 * link that failed, because Safari keeps the failure across reloads (#12455).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const page = new DOMParser().parseFromString(
  readFileSync(resolve(__dirname, '../../index.html'), 'utf-8'),
  'text/html',
);
const script = [...page.scripts].find((s) =>
  s.textContent.includes("'modulepreload'"),
);

const failLink = (attributes: Record<string, string>) => {
  const link = document.createElement('link');
  Object.entries(attributes).forEach(([k, v]) => link.setAttribute(k, v));
  document.head.append(link);
  link.dispatchEvent(new Event('error'));
};

describe('the retry of a failed modulepreload link in index.html', () => {
  const fetchMock = vi.fn(() => Promise.reject(new TypeError('Load failed')));
  let listener: EventListener;

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    const add = vi.spyOn(globalThis, 'addEventListener');
    new Function(script?.textContent ?? '')();
    listener = add.mock.calls[0][1] as EventListener;
    add.mockRestore();
  });

  afterEach(() => {
    globalThis.removeEventListener('error', listener, true);
    document.head.replaceChildren();
    fetchMock.mockClear();
    vi.unstubAllGlobals();
  });

  it('is a nonced script right after the browser check, above the links the build adds', () => {
    expect(script?.getAttribute('nonce')).toBe('{{nonce}}');
    expect(page.scripts[0].getAttribute('src')).toBe('manifest/app.js'); // the browser check runs first
    expect(page.scripts[1]).toBe(script);
    expect(script?.closest('head')).not.toBeNull();
  });

  it('asks for the file exactly once, past the cache', () => {
    failLink({ rel: 'modulepreload', href: '/assets/page.js' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('/assets/page.js', document.baseURI).href,
      { cache: 'reload' },
    );
  });

  it.each<Record<string, string>>([
    { rel: 'stylesheet', href: '/assets/page.css' },
    { rel: 'preload', as: 'font', href: '/resources/font.woff2' },
  ])('leaves a failed $rel link alone', (attributes) => {
    failLink(attributes);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
