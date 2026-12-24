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

// The lanes the app uses: a default-lane mount and transition switches.
const mount = async (element: React.ReactElement, text: string) => {
  root.render(element);
  await waitFor(() => expect(screen.getByText(text)).toBeInTheDocument());
};

const switcher = { setLang: (_lang: string) => {} };
const Switcher = ({ initial }: { initial: string }) => {
  const [lang, setLang] = useState(initial);
  useLayoutEffect(() => {
    switcher.setLang = setLang;
  }, []);
  return <App lang={lang} />;
};
const switchTo = async (lang: string) => {
  startTransition(() => switcher.setLang(lang));
  await waitFor(() =>
    expect(screen.getByText(`locale:${lang}`)).toBeInTheDocument(),
  );
};

const reactErrors = () =>
  errorSpy.mock.calls.filter((args: unknown[]) =>
    args.some((arg) => String(arg).includes('use()')),
  );

describe('useBuiLocale', () => {
  it('suspends on a cold language without the conditional use() error', async () => {
    await mount(<App lang="ko" />, 'locale:ko');
    expect(fallbacks).toBe(1);
    expect(reactErrors()).toEqual([]);
  });

  // The app has no Suspense boundary above the provider; with one directly
  // above, React commits its fallback once for an already-settled promise.
  it.each(['en', 'ja'])(
    'mounts a loaded %s locale at the root in one commit',
    async (lang) => {
      await mod.loadBuiLocale(lang);
      root.render(
        <Profiler id="root" onRender={() => (commits += 1)}>
          <Probe lang={lang} />
        </Profiler>,
      );
      await waitFor(() =>
        expect(screen.getByText(`locale:${lang}`)).toBeInTheDocument(),
      );
      expect(commits).toBe(1);
    },
  );

  it('switches to loaded and previously used languages without the fallback', async () => {
    await Promise.all(['ko', 'ja'].map(mod.loadBuiLocale));
    await mount(<Switcher initial="en" />, 'locale:en');
    fallbacks = 0;
    commits = 0;
    for (const lang of ['ko', 'ja', 'en', 'ko', 'ja']) await switchTo(lang);
    expect(fallbacks).toBe(0);
    expect(commits).toBe(5);
    expect(reactErrors()).toEqual([]);
  });

  it('keeps the current locale on screen through rapid transition switches', async () => {
    await mount(<Switcher initial="en" />, 'locale:en');
    fallbacks = 0;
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
    await mount(<App lang="fi" />, 'locale:en');
    expect(reactErrors()).toEqual([]);
  });
});
