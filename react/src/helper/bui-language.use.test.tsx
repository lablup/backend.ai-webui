/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { screen, waitFor } from '@testing-library/react';
import {
  Profiler,
  Suspense,
  startTransition,
  useLayoutEffect,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Rendered outside `act`, like the app: `act` replays a suspended render in
// place, which hides the retry React's conditional-use() check looks at.
let mod: typeof import('./bui-language');
let root: Root;
let errorSpy: ReturnType<typeof vi.spyOn>;
let fallbacks: number;
let commits: number;

beforeEach(async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = false;
  // The locale cache is module state, so each test imports a fresh copy.
  vi.resetModules();
  mod = await import('./bui-language');
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  errorSpy = vi.spyOn(console, 'error');
  fallbacks = 0;
  commits = 0;
});

afterEach(() => {
  flushSync(() => root.unmount());
  document.body.replaceChildren();
  errorSpy.mockRestore();
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
});

// Counts committed fallbacks, not speculative renders of one.
const Fallback = () => {
  useLayoutEffect(() => {
    fallbacks += 1;
  }, []);
  return <>loading</>;
};

const Probe = ({ lang }: { lang: string }) => {
  const locale = mod.useBuiLocale(lang);
  return <>locale:{locale.lang}</>;
};

const App = ({ lang }: { lang: string }) => (
  <Profiler
    id="locale"
    onRender={() => {
      commits += 1;
    }}
  >
    <Suspense fallback={<Fallback />}>
      <Probe lang={lang} />
    </Suspense>
  </Profiler>
);

const renderNow = (element: React.ReactElement) =>
  flushSync(() => root.render(element));

const reactErrors = () =>
  errorSpy.mock.calls.filter((args: unknown[]) =>
    args.some((arg) => String(arg).includes('use()')),
  );

describe('useBuiLocale', () => {
  it('suspends on a cold language without the conditional use() error', async () => {
    renderNow(<App lang="ko" />);
    expect(screen.getByText('loading')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText('locale:ko')).toBeInTheDocument(),
    );
    expect(reactErrors()).toEqual([]);
  });

  it('renders a loaded language without suspending or an extra commit', async () => {
    await mod.loadBuiLocale('ja');
    renderNow(<App lang="ja" />);
    expect(screen.getByText('locale:ja')).toBeInTheDocument();
    expect(fallbacks).toBe(0);
    expect(commits).toBe(1);
  });

  it('renders English on first paint without suspending', () => {
    renderNow(<App lang="en" />);
    expect(screen.getByText('locale:en')).toBeInTheDocument();
    expect(fallbacks).toBe(0);
  });

  it('switches between loaded languages without suspending', async () => {
    await Promise.all(['ko', 'ja'].map(mod.loadBuiLocale));
    renderNow(<App lang="en" />);
    for (const lang of ['ko', 'ja', 'en']) {
      renderNow(<App lang={lang} />);
      expect(screen.getByText(`locale:${lang}`)).toBeInTheDocument();
    }
    expect(fallbacks).toBe(0);
    expect(commits).toBe(4);
  });

  it('keeps the current locale on screen through rapid transition switches', async () => {
    const switcher = { setLang: (_lang: string) => {} };
    const Switcher = () => {
      const [lang, setLang] = useState('en');
      useLayoutEffect(() => {
        switcher.setLang = setLang;
      }, []);
      return <App lang={lang} />;
    };
    renderNow(<Switcher />);
    startTransition(() => switcher.setLang('ko'));
    startTransition(() => switcher.setLang('ja'));
    expect(screen.getByText('locale:en')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText('locale:ja')).toBeInTheDocument(),
    );
    expect(fallbacks).toBe(0);
    expect(reactErrors()).toEqual([]);
  });

  it('falls back to English when a language chunk fails to load', async () => {
    mod.buiLocaleLoaders.fi = () => Promise.reject(new Error('chunk failed'));
    renderNow(<App lang="fi" />);
    await waitFor(() =>
      expect(screen.getByText('locale:en')).toBeInTheDocument(),
    );
    expect(reactErrors()).toEqual([]);
  });
});
