/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { ProjectContextOrNull } from '../../../types/projectContext';
import DeploymentRecentReplicaList from './DeploymentRecentReplicaList';
import { Button } from '@lablup/ui-common/Button';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  useFetchKey,
} from 'backend.ai-ui';
import { ChevronRight } from 'lucide-react';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentRecentReplicasCardProps {
  /** Relay global id of the deployment. */
  deploymentId: string;
  /** Passed to the session drawer (ADR 0001). */
  project: ProjectContextOrNull;
  onViewAll: () => void;
}

const DeploymentRecentReplicasCard: React.FC<
  DeploymentRecentReplicasCardProps
> = ({ deploymentId, project, onViewAll }) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  // A refresh tick re-renders the list with its last rows until the new ones
  // arrive, instead of showing the skeleton.
  const deferredFetchKey = useDeferredValue(fetchKey);

  return (
    <BAICard
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.Replicas')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.events.RecentReplicasDescription')}
          />
        </BAIFlex>
      }
      extra={
        <BAIFlex gap="xs" align="center">
          <AutoUpdateFetchKeyButton
            settingId="deployment-recent-replicas"
            defaultAutoUpdateDelay={10_000}
            loading={deferredFetchKey !== fetchKey}
            value={fetchKey}
            onChange={(key) => updateFetchKey(key)}
          />
          <Button
            variant="ghost"
            size="sm"
            label={t('dashboard.card.ViewAll')}
            endContent={<ChevronRight size="1em" />}
            onClick={onViewAll}
          />
        </BAIFlex>
      }
    >
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentRecentReplicaList
            deploymentId={deploymentId}
            fetchKey={deferredFetchKey}
            project={project}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentRecentReplicasCard;
