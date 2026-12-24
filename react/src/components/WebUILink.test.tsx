/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { setPreloadableRoutes } from '../helper/routePreload';
import WebUILink from './WebUILink';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('WebUILink', () => {
  const preload = vi.fn(async () => {});

  beforeEach(() => {
    preload.mockClear();
    setPreloadableRoutes([{ path: '/data', handle: { preload } }]);
  });

  it.each([
    ['the pointer enters', fireEvent.pointerEnter, 'onPointerEnter'],
    ['it takes focus', fireEvent.focus, 'onFocus'],
  ] as const)(
    'loads the page code when %s and calls the given handler',
    (_, trigger, handlerName) => {
      const handler = vi.fn();
      render(
        <MemoryRouter>
          <WebUILink to="/data?tab=x" {...{ [handlerName]: handler }}>
            Data
          </WebUILink>
        </MemoryRouter>,
      );
      expect(preload).not.toHaveBeenCalled();
      trigger(screen.getByRole('link', { name: 'Data' }));
      expect(preload).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledTimes(1);
    },
  );
});
