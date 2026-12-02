/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import MainLayoutLoader from './MainLayoutLoader';
import { preloadMainLayout } from './lazyMainLayout';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./lazyMainLayout', () => ({ preloadMainLayout: vi.fn() }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('MainLayoutLoader', () => {
  it('offers a reload when the shell fails to load', async () => {
    vi.mocked(preloadMainLayout).mockRejectedValue(new Error('chunk 404'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onReload = vi.fn();

    render(
      <Suspense fallback={null}>
        <MainLayoutLoader onReload={onReload} />
      </Suspense>,
    );

    const reload = await screen.findByRole('button', {
      name: 'errorBoundary.ReloadPage',
    });
    expect(screen.getAllByRole('button')).toHaveLength(1);

    await userEvent.click(reload);

    expect(onReload).toHaveBeenCalledTimes(1);
  });
});
