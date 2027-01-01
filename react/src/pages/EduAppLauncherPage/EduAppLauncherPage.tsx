/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CSSTokenVariables } from '../../components/MainLayout/MainLayout';
import React, { Suspense } from 'react';

const EduAppLauncherLazy = React.lazy(
  () => import('./components/EduAppLauncher'),
);

/**
 * Standalone page for the app launcher links, outside MainLayout. The route's
 * `STokenLoginBoundary` signs in before this page mounts.
 */
const EduAppLauncherPage: React.FC<{
  extraParams: Record<string, string>;
}> = ({ extraParams }) => {
  return (
    <>
      <CSSTokenVariables />
      <Suspense fallback={null}>
        <EduAppLauncherLazy extraParams={extraParams} />
      </Suspense>
    </>
  );
};

export default EduAppLauncherPage;
