/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useLoadOnNavigation, useWebUINavigate } from '.';
import { act, renderHook, waitFor } from '@testing-library/react';
import { parseAsString, useQueryStates } from 'nuqs';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import type { PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const wrapper = ({ children }: PropsWithChildren) => (
  <NuqsAdapter defaultOptions={{ shallow: false }}>
    <BrowserRouter>{children}</BrowserRouter>
  </NuqsAdapter>
);

const renderPage = () => {
  const load = vi.fn();
  const { result } = renderHook(
    () => {
      const [, setQueryParams] = useQueryStates({
        tab: parseAsString,
        filter: parseAsString,
      });
      useLoadOnNavigation(load);
      return { navigate: useWebUINavigate(), setQueryParams };
    },
    { wrapper },
  );
  return { load, result };
};

describe('useLoadOnNavigation', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/admin/agent?tab=storages');
  });

  it('loads on mount, after a link to the same path, and after a back, with the query string of each', async () => {
    const { load, result } = renderPage();
    expect(load.mock.calls).toEqual([['?tab=storages']]);

    await act(async () => {
      result.current.navigate('/admin/agent?tab=agents&filter=x');
    });
    expect(load.mock.calls.slice(1)).toEqual([['?tab=agents&filter=x']]);

    await act(async () => {
      result.current.navigate(-1);
    });
    await waitFor(() =>
      expect(load.mock.calls.slice(2)).toEqual([['?tab=storages']]),
    );
  });

  it.each(['push', 'replace'] as const)(
    "does not load for the page's own URL writes (%s)",
    async (history) => {
      const { load, result } = renderPage();
      load.mockClear();

      await act(async () => {
        await result.current.setQueryParams({ filter: 'x' }, { history });
      });

      expect(window.location.search).toContain('filter=x');
      expect(load).not.toHaveBeenCalled();
    },
  );

  it('loads again when StrictMode remounts the effects, which dispose the first query', () => {
    const load = vi.fn();
    renderHook(() => useLoadOnNavigation(load), {
      wrapper,
      reactStrictMode: true,
    });

    expect(load.mock.calls).toEqual([['?tab=storages'], ['?tab=storages']]);
  });
});
