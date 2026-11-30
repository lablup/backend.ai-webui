/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CSSTokenVariables } from '../../components/MainLayout/MainLayout';
import { useApiEndpoint } from '../../hooks/useApiEndpoint';
import { useInitializeConfig } from '../../hooks/useWebUIConfig';
import { useBAILogger } from 'backend.ai-ui';
import React, { Suspense, useEffect } from 'react';

const ChangePasswordViewLazy = React.lazy(
  () => import('./components/ChangePasswordView'),
);

/**
 * Standalone page for changing forgotten password.
 * Renders outside MainLayout (no sidebar).
 * Gets apiEndpoint from localStorage or config.
 */
const ChangePasswordPage: React.FC = () => {
  'use memo';
  const { logger } = useBAILogger();
  const { loadPublicConfig } = useInitializeConfig();
  useEffect(() => {
    loadPublicConfig().catch((error) =>
      logger.error('[ChangePasswordPage] public config load failed', error),
    );
  }, [loadPublicConfig, logger]);

  return (
    <>
      <CSSTokenVariables />
      <Suspense fallback={null}>
        <ChangePasswordPageContent />
      </Suspense>
    </>
  );
};

const ChangePasswordPageContent: React.FC = () => {
  'use memo';
  const apiEndpoint = useApiEndpoint();

  return <ChangePasswordViewLazy apiEndpoint={apiEndpoint} active={true} />;
};

export default ChangePasswordPage;
