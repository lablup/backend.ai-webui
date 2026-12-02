/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { preloadMainLayout, logError } = vi.hoisted(() => ({
  preloadMainLayout: vi.fn(),
  logError: vi.fn(),
}));

vi.mock('./lazyMainLayout', () => ({ preloadMainLayout }));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAILogger: () => ({ logger: { error: logError } }),
}));

// The loader's lazy element lives at module scope; each test needs its own.
const renderLoader = async (onReload = vi.fn()) => {
  vi.resetModules();
  const { default: MainLayoutLoader } = await import('./MainLayoutLoader');
  render(
    <ErrorBoundary
      fallbackRender={({ error }) => <p>outer: {(error as Error).message}</p>}
    >
      <Suspense fallback={null}>
        <MainLayoutLoader onReload={onReload} />
      </Suspense>
    </ErrorBoundary>,
  );
  return onReload;
};

describe('MainLayoutLoader', () => {
  beforeEach(() => {
    preloadMainLayout.mockReset();
    logError.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('offers a reload when the shell chunk fails to load', async () => {
    preloadMainLayout.mockRejectedValue(new Error('chunk 404'));
    const onReload = await renderLoader();

    const reload = await screen.findByRole('button', {
      name: 'errorBoundary.ReloadPage',
    });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText(/^outer:/)).toBeNull();

    await userEvent.click(reload);
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('passes a render error in the loaded shell to the outer boundary', async () => {
    const Shell = () => {
      throw new Error('shell render failed');
    };
    preloadMainLayout.mockResolvedValue({ default: Shell });
    const dismissSplash = vi.fn();
    vi.stubGlobal('__dismissSplash', dismissSplash);
    await renderLoader();

    expect(await screen.findByText('outer: shell render failed')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText('error.NetworkConnectionFailed')).toBeNull();
    expect(logError).not.toHaveBeenCalled();
    expect(dismissSplash).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('logs the import error behind a failed shell load', async () => {
    const importError = new Error('chunk 404');
    preloadMainLayout.mockRejectedValue(importError);
    await renderLoader();

    await screen.findByRole('button', { name: 'errorBoundary.ReloadPage' });
    expect(logError).toHaveBeenCalledWith(
      'Failed to load the shell',
      importError,
    );
  });
});
