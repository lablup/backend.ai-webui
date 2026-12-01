/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../app-shim';
import { useBAILogger } from 'backend.ai-ui';
import React from 'react';
import { ErrorBoundary, type ErrorBoundaryProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

type HeadlessErrorBoundaryProps = React.PropsWithChildren<
  Pick<ErrorBoundaryProps, 'onError' | 'resetKeys'>
>;

const HeadlessErrorBoundary: React.FC<HeadlessErrorBoundaryProps> = ({
  children,
  onError,
  resetKeys,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  return (
    <ErrorBoundary
      resetKeys={resetKeys}
      // eslint-disable-next-line no-restricted-syntax -- the one sanctioned null fallback, ADR 0045
      fallbackRender={() => null}
      onError={(error, info) => {
        logger
          .withContext('errorBoundary', {
            componentStack: info.componentStack,
          })
          .error(error);
        message.error(t('error.UnexpectedError'));
        onError?.(error, info);
      }}
    >
      {children}
    </ErrorBoundary>
  );
};

export default HeadlessErrorBoundary;
