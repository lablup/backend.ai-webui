/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadMainLayout } from './components/MainLayout/lazyMainLayout';
import { buildPath } from './helper/pathBuilder';
import { preloadRoute } from './helper/routePreload';

const ignore = () => {};

/**
 * Starts the authenticated shell, the first page and the root openers in
 * parallel. Call it only from `connectViaGQL`'s `onManagerSupported`: no code
 * of the signed-in app loads before the manager version check (ADR 0052).
 */
export function preloadAfterSignIn() {
  preloadMainLayout().catch(ignore);
  // The page the URL asks for, or the dashboard behind `/` and its redirects.
  if (!preloadRoute(globalThis.location.pathname)) {
    preloadRoute(buildPath('project', 'dashboard', '_'));
  }
  import('./components/FolderExplorerOpener').catch(ignore);
  import('./components/FolderInvitationResponseModalOpener').catch(ignore);
  import('./components/FileUploadManager').catch(ignore);
}
