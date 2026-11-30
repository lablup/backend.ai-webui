/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CSSTokenVariables } from '../../components/MainLayout/MainLayout';
import { useApiEndpoint } from '../../hooks/useApiEndpoint';
import { useInitializeConfig } from '../../hooks/useWebUIConfig';
import { useBAILogger } from 'backend.ai-ui';
import React, { Suspense, useEffect } from 'react';

const EmailVerificationViewLazy = React.lazy(
  () => import('./components/EmailVerificationView'),
);

/**
 * Standalone page for email verification.
 * Renders outside MainLayout (no sidebar).
 * Gets apiEndpoint from localStorage or config.
 */
const EmailVerificationPage: React.FC = () => {
  'use memo';
  const { logger } = useBAILogger();
  const { loadPublicConfig } = useInitializeConfig();
  useEffect(() => {
    loadPublicConfig().catch((error) =>
      logger.error('[EmailVerificationPage] public config load failed', error),
    );
  }, [loadPublicConfig, logger]);

  return (
    <>
      <CSSTokenVariables />
      <Suspense fallback={null}>
        <EmailVerificationPageContent />
      </Suspense>
    </>
  );
};

const EmailVerificationPageContent: React.FC = () => {
  'use memo';
  const apiEndpoint = useApiEndpoint();

  return <EmailVerificationViewLazy apiEndpoint={apiEndpoint} active={true} />;
};

export default EmailVerificationPage;
