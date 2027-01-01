/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ScopedUsageTrend from '../../../components/ScopedUsageTrend';
import { useIsFetching } from '@tanstack/react-query';
import {
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  BAISkeleton,
  BAIText,
  useFetchKey,
} from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

/** The usage trend of the deployment's sessions, refreshed on its own. */
const DeploymentUsageTrendCard: React.FC<{ deploymentId: string }> = ({
  deploymentId,
}) => {
  'use memo';
  const { t } = useTranslation();
  // Not the page's key: it changes every few seconds during a rollout.
  const [fetchKey, updateFetchKey] = useFetchKey();
  const scope = { deploymentId };
  const isFetching =
    useIsFetching({ queryKey: ['ScopedUsageTrend', scope] }) > 0;

  return (
    <BAICard
      title={t('session.usageTrend.Title')}
      extra={
        <BAIFlex gap="xs" align="center">
          <BAIText type="secondary">{t('session.usageTrend.LastHour')}</BAIText>
          <BAIFetchKeyButton
            loading={isFetching}
            value={fetchKey}
            onChange={updateFetchKey}
          />
        </BAIFlex>
      }
    >
      <BAIErrorBoundary resetKeys={[fetchKey]}>
        <Suspense fallback={<BAISkeleton />}>
          <ScopedUsageTrend scope={scope} fetchKey={fetchKey} />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentUsageTrendCard;
