/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

type MainLayoutModule = typeof import('./MainLayout');

const shellImports = [
  () => import('./MainLayout'),
  // The route tree's elements, so the first page does not wait on them.
  () => import('./ProjectScopeLayout'),
  () => import('./AdminScopeLayout'),
  () => import('../RouteAccessGuard'),
  () => import('../MenuRedirects'),
  () => import('../../legacyRedirects'),
];

// Chromium keeps a failed module fetch for the page's lifetime, so importing
// the same URL again fails without a request; a new query string refetches.
const importUnderNewUrl = (error: unknown) => {
  const url = /(https?:\/\/\S+)$/.exec(
    error instanceof Error ? error.message : '',
  )?.[1];
  if (!url) throw error;
  return import(/* @vite-ignore */ `${url}?retry=${Date.now()}`);
};

let mainLayoutModule: Promise<MainLayoutModule> | undefined;

const loadShell = (fresh: boolean) =>
  (mainLayoutModule ??= Promise.all(
    shellImports.map((load) =>
      fresh ? load().catch(importUnderNewUrl) : load(),
    ),
  )
    .then(([mainLayout]) => mainLayout as MainLayoutModule)
    .catch((error: unknown) => {
      mainLayoutModule = undefined;
      throw error;
    }));

// The login page bundle leaves the shell out (ADR 0048);
// `preloadAfterSignIn` starts this download when a sign-in begins.
export const preloadMainLayout = () => loadShell(false);

/** Loads the shell after a failed load, refetching the chunks that failed. */
export const retryMainLayout = () => loadShell(true);
