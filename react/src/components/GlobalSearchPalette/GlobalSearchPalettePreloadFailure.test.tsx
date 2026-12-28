/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * The warm-up's download fails, as when the page is left while it runs. It
 * lives in its own file because the module mock rejects for the whole file.
 */
import GlobalSearchPaletteButton from './GlobalSearchPaletteButton';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const loadPaletteModule = vi.fn();

vi.mock('./GlobalSearchPalette', () => {
  loadPaletteModule();
  throw new TypeError('Importing a module script failed.');
});

const i18nInstance = { language: 'en' };

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: i18nInstance }),
}));

vi.mock('../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false, setThemeMode: vi.fn() }),
}));

describe('GlobalSearchPaletteButton failed chunk preload', () => {
  const onUnhandledRejection = vi.fn();

  beforeEach(() => {
    process.on('unhandledRejection', onUnhandledRejection);
  });

  afterEach(() => {
    process.off('unhandledRejection', onUnhandledRejection);
  });

  it('leaves no unhandled rejection and keeps the trigger', async () => {
    render(<GlobalSearchPaletteButton />);

    await waitFor(() => expect(loadPaletteModule).toHaveBeenCalled());
    // Node reports an unhandled rejection after the microtasks have run.
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(onUnhandledRejection).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'webui.menu.Search' }),
    ).toBeInTheDocument();
  });
});
