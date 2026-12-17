/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useRouterPushEffect, useWebUINavigate } from '.';
import { act, renderHook } from '@testing-library/react';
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
  const loaded = vi.fn();
  const { result } = renderHook(
    () => {
      const [queryParams, setQueryParams] = useQueryStates({
        tab: parseAsString,
        filter: parseAsString,
      });
      useRouterPushEffect(() => loaded(queryParams));
      return { navigate: useWebUINavigate(), setQueryParams };
    },
    { wrapper },
  );
  return { loaded, result };
};

describe('useRouterPushEffect', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/admin/agent?tab=storages');
  });

  it('runs once after a link to the same path, with the query state of the link', async () => {
    const { loaded, result } = renderPage();

    await act(async () => {
      result.current.navigate('/admin/agent?tab=agents&filter=x');
    });

    expect(loaded.mock.calls).toEqual([[{ tab: 'agents', filter: 'x' }]]);
  });

  it.each(['push', 'replace'] as const)(
    "stays silent for the page's own URL writes (%s)",
    async (history) => {
      const { loaded, result } = renderPage();

      await act(async () => {
        await result.current.setQueryParams({ filter: 'x' }, { history });
      });

      expect(window.location.search).toContain('filter=x');
      expect(loaded).not.toHaveBeenCalled();
    },
  );
});
