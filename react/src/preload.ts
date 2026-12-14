/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadMainLayout } from './components/MainLayout/lazyMainLayout';

const ignore = () => {};

const FAST_SHELL_LOAD_MS = 300;

let isShellPreloadStarted = false;
let openBesideShell = () => {};
const besideShell = new Promise<void>((resolve) => {
  openBesideShell = resolve;
  document.addEventListener('main-layout-ready', () => resolve(), {
    once: true,
  });
});

/**
 * Starts the authenticated shell download, then the first page and the root
 * openers when the shell arrived within `FAST_SHELL_LOAD_MS`. Call it when a
 * sign-in starts (submitted form, a found session, an sToken), not on the idle
 * login page, whose own paint it would slow down.
 */
export function preloadAfterSignIn() {
  if (isShellPreloadStarted) return;
  isShellPreloadStarted = true;
  const startedAt = performance.now();
  preloadMainLayout().then(
    () => {
      if (performance.now() - startedAt >= FAST_SHELL_LOAD_MS) return;
      openBesideShell();
      import('./pages/DashboardPage/DashboardPage').catch(ignore);
      import('./components/FolderExplorerOpener').catch(ignore);
      import('./components/FolderInvitationResponseModalOpener').catch(ignore);
      import('./components/FileUploadManager').catch(ignore);
    },
    () => {
      isShellPreloadStarted = false;
    },
  );
}

/**
 * Imports a lazy module `routes.tsx` renders beside the shell: at once when
 * the first page was preloaded, otherwise once the shell has mounted.
 */
export const importBesideShell = <T>(load: () => Promise<T>): Promise<T> =>
  besideShell.then(load);
