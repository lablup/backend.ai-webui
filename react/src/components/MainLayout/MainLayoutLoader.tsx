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

/** The shell's chunks failed to load; `cause` is the import error. */
export class ShellLoadError extends Error {
  constructor(cause: unknown) {
    super('Failed to load the shell', { cause });
    this.name = 'ShellLoadError';
  }
}

const MainLayout = React.lazy(() =>
  preloadMainLayout().catch((error: unknown) => {
    throw new ShellLoadError(error);
  }),
);

const reloadPage = () => window.location.reload();

/**
 * Renders the lazily loaded shell (ADR 0048). When its chunks fail to load,
 * a dialog above the login backdrop offers a reload: the browser keeps a
 * failed module fetch, so only a new page loads the shell again. Any other
 * error is rethrown to the route-root boundary.
 */
const MainLayoutLoader: React.FC<{ onReload?: () => void }> = ({
  onReload = reloadPage,
}) => {
  'use memo';
  const { logger } = useBAILogger();
  return (
    <ErrorBoundary
      onError={(error) => {
        if (error instanceof ShellLoadError)
          logger.error(error.message, error.cause);
      }}
      fallbackRender={({ error }) => {
        if (!(error instanceof ShellLoadError)) {
          // The login backdrop would cover the route-root error card.
          (globalThis as any).__dismissSplash?.();
          throw error;
        }
        return <ShellLoadErrorModal onReload={onReload} />;
      }}
    >
      <MainLayout />
    </ErrorBoundary>
  );
};

const ShellLoadErrorModal: React.FC<{ onReload: () => void }> = ({
  onReload,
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
        <Button
          variant="primary"
          onClick={onReload}
          label={t('errorBoundary.ReloadPage')}
        />
      }
    >
      {t('error.NetworkConnectionFailed')}
    </BAIModal>
  );
};

export default MainLayoutLoader;
