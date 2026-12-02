/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadMainLayout } from './lazyMainLayout';
import { Button } from '@lablup/ui-common/Button';
import { BAIModal, useBAILogger } from 'backend.ai-ui';
import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

const MainLayout = React.lazy(preloadMainLayout);

const reloadPage = () => window.location.reload();

/**
 * Renders the lazily loaded shell (ADR 0048). When its chunks fail to load,
 * a dialog above the login backdrop offers a reload: the browser keeps a
 * failed module fetch, so only a new page loads the shell again.
 */
const MainLayoutLoader: React.FC<{ onReload?: () => void }> = ({
  onReload = reloadPage,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { logger } = useBAILogger();
  return (
    <ErrorBoundary
      onError={(error) => logger.error('Failed to load the shell', error)}
      fallback={
        <BAIModal
          open
          title={t('errorBoundary.Title')}
          closable={false}
          mask={{ closable: false }}
          footer={
            <Button
              variant="primary"
              onClick={onReload}
              label={t('errorBoundary.ReloadPage')}
            />
          }
        >
          {t('error.NetworkConnectionFailed')}
        </BAIModal>
      }
    >
      <MainLayout />
    </ErrorBoundary>
  );
};

export default MainLayoutLoader;
