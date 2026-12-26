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
  useFetchKey,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentEventsCardProps {
  /** The deployment's UUID. */
  deploymentId: string;
}

const DeploymentEventsCard: React.FC<DeploymentEventsCardProps> = ({
  deploymentId,
}) => {
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  // A refresh tick re-renders the list with its last rows until the new ones
  // arrive, instead of showing the skeleton.
  const deferredFetchKey = useDeferredValue(fetchKey);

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
          loading={deferredFetchKey !== fetchKey}
          value={fetchKey}
          onChange={(key) => updateFetchKey(key)}
        />
      }
    >
      {/* A failed poll is retried by the next one, or by the refresh button. */}
      <BAIErrorBoundary resetKeys={[deferredFetchKey]}>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentEventList
            deploymentId={deploymentId}
            fetchKey={deferredFetchKey}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentEventsCard;
