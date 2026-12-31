/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import DeploymentEventList from './DeploymentEventList';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  INITIAL_FETCH_KEY,
  useFetchKey,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentEventsCardProps {
  /** The deployment's UUID. */
  deploymentId: string;
  /** Changes when the page's refresh button is pressed; the list is read again. */
  refreshKey?: string;
}

const DeploymentEventsCard: React.FC<DeploymentEventsCardProps> = ({
  deploymentId,
  refreshKey,
}) => {
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const listKey =
    refreshKey && refreshKey !== INITIAL_FETCH_KEY
      ? `${fetchKey}:${refreshKey}`
      : fetchKey;
  // A refresh tick re-renders the list with its last rows until the new ones
  // arrive, instead of showing the skeleton.
  const deferredFetchKey = useDeferredValue(listKey);

  return (
    <BAICard
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.Events')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.tab.description.Events')}
          />
        </BAIFlex>
      }
      extra={
        <AutoUpdateFetchKeyButton
          settingId="deployment-events"
          defaultAutoUpdateDelay={10_000}
          loading={deferredFetchKey !== listKey}
          value={fetchKey}
          onChange={(key) => updateFetchKey(key)}
        />
      }
    >
      {/* A failed poll is retried by the next one, or by the refresh button. */}
      <BAIErrorBoundary resetKeys={[deferredFetchKey]}>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentEventList
            // The search box keeps its own text: start it again for another deployment.
            key={deploymentId}
            deploymentId={deploymentId}
            fetchKey={deferredFetchKey}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentEventsCard;
