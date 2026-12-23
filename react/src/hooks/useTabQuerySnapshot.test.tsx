/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useTabQuerySnapshot } from '.';
import { act, renderHook } from '@testing-library/react';
import { parseAsStringLiteral } from 'nuqs';
import React from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

const parser = parseAsStringLiteral(['model', 'general']).withDefault('model');

describe('useTabQuerySnapshot on a nested tab set', () => {
  it('uses its own key and stores nothing while the page tab is hidden', async () => {
    let isActive = true;
    let result: { current: ReturnType<typeof useTabQuerySnapshot> };
    let children: React.ReactNode;
    const router = createMemoryRouter([{ path: '*', element: <Host /> }], {
      initialEntries: ['/admin/deployments?kind=general&current=3'],
    });
    function Host() {
      return children;
    }
    const hook = renderHook(
      () => useTabQuerySnapshot(parser, { key: 'kind', isActive }),
      {
        wrapper: ({ children: probe }) => {
          children = probe;
          return <RouterProvider router={router} />;
        },
      },
    );
    result = hook.result;
    expect(result.current.currentTab).toBe('general');

    isActive = false;
    await act(() => router.navigate('?tab=runtime-variants'));
    isActive = true;
    await act(() => router.navigate('?kind=general&current=3'));

    await act(() => result.current.onTabChange('model'));
    expect(router.state.location.search).toBe('?kind=model');
    await act(() => result.current.onTabChange('general'));
    expect(router.state.location.search).toBe('?kind=general&current=3');
  });
});
