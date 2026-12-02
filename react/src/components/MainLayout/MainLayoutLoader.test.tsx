/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import MainLayoutLoader from './MainLayoutLoader';
import { preloadMainLayout, retryMainLayout } from './lazyMainLayout';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./lazyMainLayout', () => ({
  preloadMainLayout: vi.fn(),
  retryMainLayout: vi.fn(),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('MainLayoutLoader', () => {
  it('re-imports the shell when Retry is pressed after a failed load', async () => {
    // The first load fails; a retry succeeds once the chunk is reachable.
    let reachable = false;
    vi.mocked(preloadMainLayout).mockRejectedValue(new Error('chunk 404'));
    vi.mocked(retryMainLayout).mockImplementation(() =>
      reachable
        ? Promise.resolve({
            default: () => <p>shell</p>,
          } as unknown as Awaited<ReturnType<typeof retryMainLayout>>)
        : Promise.reject(new Error('chunk 404')),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <Suspense fallback={null}>
        <MainLayoutLoader />
      </Suspense>,
    );

    const retry = await screen.findByRole('button', { name: 'button.Retry' });
    expect(
      screen.getByRole('button', { name: 'errorBoundary.ReloadPage' }),
    ).toBeTruthy();
    expect(screen.queryByText('shell')).toBeNull();

    reachable = true;
    await userEvent.click(retry);

    expect(await screen.findByText('shell')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'button.Retry' })).toBeNull();
  });
});
