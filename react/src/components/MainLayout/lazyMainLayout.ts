/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import React from 'react';

let mainLayoutModule: Promise<typeof import('./MainLayout')> | undefined;

// The login page bundle leaves the shell out (ADR 0048);
// `preloadAfterSignIn` starts this download when a sign-in begins.
export const preloadMainLayout = () =>
  (mainLayoutModule ??= Promise.all([
    import('./MainLayout'),
    // The route tree's elements, so the first page does not wait on them.
    import('./ProjectScopeLayout'),
    import('./AdminScopeLayout'),
    import('../RouteAccessGuard'),
    import('../MenuRedirects'),
    import('../../legacyRedirects'),
  ])
    .then(([mainLayout]) => mainLayout)
    .catch((error: unknown) => {
      mainLayoutModule = undefined;
      throw error;
    }));

export const LazyMainLayout = React.lazy(preloadMainLayout);
