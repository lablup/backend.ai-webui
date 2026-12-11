/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadMainLayout } from './components/MainLayout/lazyMainLayout';

const ignore = () => {};

/**
 * Starts the authenticated shell, the first page and the root openers in
 * parallel. Call it when a sign-in starts (submitted form, a found session,
 * an sToken), not on the idle login page, whose own paint it would slow down.
 */
export function preloadAfterSignIn() {
  preloadMainLayout().catch(ignore);
  import('./pages/DashboardPage/DashboardPage').catch(ignore);
  import('./components/FolderExplorerOpener').catch(ignore);
  import('./components/FolderInvitationResponseModalOpener').catch(ignore);
  import('./components/FileUploadManager').catch(ignore);
}
