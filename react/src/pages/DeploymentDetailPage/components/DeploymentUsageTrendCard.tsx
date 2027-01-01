/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ScopedUsageTrend from '../../../components/ScopedUsageTrend';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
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
  const queryClient = useQueryClient();
  // Not the page's key: it changes every few seconds during a rollout.
  const [fetchKey, updateFetchKey] = useFetchKey();
  const scope = { deploymentId };
  const queryKey = ['ScopedUsageTrend', scope];
  const isFetching = useIsFetching({ queryKey }) > 0;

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
      <BAIErrorBoundary
        resetKeys={[fetchKey]}
        // A failed first read would be thrown again, by a refresh or a later
        // visit, without being sent.
        onError={() =>
          queryClient.removeQueries({
            queryKey,
            predicate: (query) => query.state.data === undefined,
          })
        }
      >
        <Suspense fallback={<BAISkeleton />}>
          <ScopedUsageTrend scope={scope} fetchKey={fetchKey} />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentUsageTrendCard;
