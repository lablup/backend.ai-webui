/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadMainLayout, retryMainLayout } from './lazyMainLayout';
import { Button } from '@lablup/ui-common/Button';
import { BAIFlex, BAIModal, useBAILogger } from 'backend.ai-ui';
import React, { useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

/**
 * Renders the lazily loaded shell (ADR 0048). When its chunks fail to load
 * (a deploy removed them, or the network dropped), a dialog opens above the
 * login backdrop, which covers the page until the shell mounts. Retry needs a
 * new lazy, because `React.lazy` keeps a rejection.
 */
const MainLayoutLoader: React.FC = () => {
  'use memo';
  const [Layout, setLayout] = useState(() => React.lazy(preloadMainLayout));
  const { logger } = useBAILogger();
  return (
    <ErrorBoundary
      onError={(error) => logger.error('Failed to load the shell', error)}
      fallbackRender={({ resetErrorBoundary }) => (
        <MainLayoutLoadError
          onRetry={() => {
            setLayout(() => React.lazy(retryMainLayout));
            resetErrorBoundary();
          }}
        />
      )}
    >
      <Layout />
    </ErrorBoundary>
  );
};

const MainLayoutLoadError: React.FC<{ onRetry: () => void }> = ({
  onRetry,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIModal
      open
      title={t('errorBoundary.Title')}
      closable={false}
      mask={{ closable: false }}
      footer={
        <BAIFlex gap="xs" justify="end">
          <Button
            onClick={() => window.location.reload()}
            label={t('errorBoundary.ReloadPage')}
          />
          <Button
            variant="primary"
            onClick={onRetry}
            label={t('button.Retry')}
          />
        </BAIFlex>
      }
    >
      {t('error.NetworkConnectionFailed')}
    </BAIModal>
  );
};

export default MainLayoutLoader;
