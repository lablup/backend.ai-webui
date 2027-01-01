/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Banner } from '@lablup/ui-common/Banner';
import { BAIButton } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface MetricStoreErrorBannerProps {
  /** A code `isMetricStoreError` accepts. */
  code: string;
  onRetry: () => Promise<void>;
}

/** Why the usage trend has no data: no metric store, or one that does not answer. */
const MetricStoreErrorBanner: React.FC<MetricStoreErrorBannerProps> = ({
  code,
  onRetry,
}) => {
  'use memo';
  const { t } = useTranslation();

  return code.endsWith('_unavailable') ? (
    <Banner status="info" title={t('session.usageTrend.StoreNotConfigured')} />
  ) : (
    <Banner
      status="error"
      title={t('session.usageTrend.QueryFailed')}
      endContent={<BAIButton action={onRetry}>{t('button.Retry')}</BAIButton>}
    />
  );
};

export default MetricStoreErrorBanner;
