/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { preloadMainLayout, loaded } = vi.hoisted(() => ({
  preloadMainLayout: vi.fn(),
  loaded: [] as string[],
}));

vi.mock('./components/MainLayout/lazyMainLayout', () => ({
  preloadMainLayout,
}));
vi.mock('./pages/DashboardPage/DashboardPage', () => {
  loaded.push('DashboardPage');
  return { default: () => null };
});
vi.mock('./components/FolderExplorerOpener', () => {
  loaded.push('FolderExplorerOpener');
  return { default: () => null };
});
vi.mock('./components/FolderInvitationResponseModalOpener', () => {
  loaded.push('FolderInvitationResponseModalOpener');
  return { default: () => null };
});
vi.mock('./components/FileUploadManager', () => {
  loaded.push('FileUploadManager');
  return { default: () => null };
});

const FIRST_PAGE = [
  'DashboardPage',
  'FileUploadManager',
  'FolderExplorerOpener',
  'FolderInvitationResponseModalOpener',
];

const importPreload = async () => {
  vi.resetModules();
  return import('./preload');
};

describe('preloadAfterSignIn', () => {
  let now = 0;
  let resolveShell: () => void;
  let rejectShell: (error: Error) => void;

  beforeEach(() => {
    loaded.length = 0;
    now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    preloadMainLayout.mockReset();
    preloadMainLayout.mockImplementation(
      () =>
        new Promise<void>((resolve, reject) => {
          resolveShell = resolve;
          rejectShell = reject;
        }),
    );
  });

  it('preloads the first page when the shell arrives fast', async () => {
    const { preloadAfterSignIn, importBesideShell } = await importPreload();
    preloadAfterSignIn();
    expect(loaded).toEqual([]);

    now = 50;
    resolveShell();
    await vi.waitFor(() => expect([...loaded].sort()).toEqual(FIRST_PAGE));
    const load = vi.fn(() => Promise.resolve('module'));
    await expect(importBesideShell(load)).resolves.toBe('module');
  });

  it('leaves the first page to render when the shell arrives slowly', async () => {
    const { preloadAfterSignIn, importBesideShell } = await importPreload();
    preloadAfterSignIn();

    now = 4900;
    resolveShell();
    const load = vi.fn(() => Promise.resolve('module'));
    const imported = importBesideShell(load);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(loaded).toEqual([]);
    expect(load).not.toHaveBeenCalled();

    document.dispatchEvent(new CustomEvent('main-layout-ready'));
    await expect(imported).resolves.toBe('module');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('starts the shell download once for repeated calls', async () => {
    const { preloadAfterSignIn } = await importPreload();
    preloadAfterSignIn();
    preloadAfterSignIn();
    expect(preloadMainLayout).toHaveBeenCalledTimes(1);
  });

  it('starts the shell download again after it failed', async () => {
    const { preloadAfterSignIn } = await importPreload();
    preloadAfterSignIn();
    rejectShell(new Error('chunk 404'));
    await vi.waitFor(() => {
      preloadAfterSignIn();
      expect(preloadMainLayout).toHaveBeenCalledTimes(2);
    });
    expect(loaded).toEqual([]);
  });
});
