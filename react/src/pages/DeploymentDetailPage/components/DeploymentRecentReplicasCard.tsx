/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRecentReplicasCard_deployment$key } from '../../../__generated__/DeploymentRecentReplicasCard_deployment.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { ProjectContextOrNull } from '../../../types/projectContext';
import DeploymentRecentReplicaList from './DeploymentRecentReplicaList';
import { Heading } from '@lablup/ui-common/Heading';
import { Link } from '@lablup/ui-common/Link';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  BAIText,
  useFetchKey,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentRecentReplicasCardProps {
  deploymentFrgmt: DeploymentRecentReplicasCard_deployment$key;
  /** Relay global id of the deployment. */
  deploymentId: string;
  /** Passed to the session drawer (ADR 0001). */
  project: ProjectContextOrNull;
  onViewAll: () => void;
}

const DeploymentRecentReplicasCard: React.FC<
  DeploymentRecentReplicasCardProps
> = ({ deploymentFrgmt, deploymentId, project, onViewAll }) => {
  const { t } = useTranslation();
  // The list query spreads this fragment too, so the card's own refresh keeps
  // the count in step with the rows.
  const deployment = useFragment(
    graphql`
      fragment DeploymentRecentReplicasCard_deployment on ModelDeployment {
        replicaState {
          desiredReplicaCount
        }
        # The summary's Replicas count: an unchecked replica counts only when
        # neither the current revision nor the one being applied has a health check.
        healthyReplicas: replicas(
          filter: {
            status: { equals: RUNNING }
            healthStatus: { equals: HEALTHY }
          }
        ) {
          count
        }
        uncheckedReplicas: replicas(
          filter: {
            status: { equals: RUNNING }
            healthStatus: { equals: NOT_CHECKED }
          }
          limit: 100
        ) {
          count
          edges {
            node {
              id
              revisionId
            }
          }
        }
        currentRevision {
          id
          modelDefinition {
            models {
              service {
                healthCheck {
                  enable
                }
              }
            }
          }
        }
        deployingRevision {
          id
          modelDefinition {
            models {
              service {
                healthCheck {
                  enable
                }
              }
            }
          }
        }
      }
    `,
    deploymentFrgmt,
  );
  const hasHealthCheck = [
    deployment.currentRevision,
    deployment.deployingRevision,
  ].some((revision) =>
    revision?.modelDefinition?.models?.some(
      (model) => model?.service?.healthCheck?.enable,
    ),
  );
  const availableReplicas =
    (deployment.healthyReplicas?.count ?? 0) +
    (hasHealthCheck ? 0 : (deployment.uncheckedReplicas?.count ?? 0));
  const [fetchKey, updateFetchKey] = useFetchKey();
  // A refresh tick re-renders the list with its last rows until the new ones
  // arrive, instead of showing the skeleton.
  const deferredFetchKey = useDeferredValue(fetchKey);

  return (
    <BAICard
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.Replicas')}</Heading>
          <BAIText
            type="secondary"
            title={t('deployment.summary.AvailableOfDesired')}
          >
            {`${availableReplicas} / ${deployment.replicaState?.desiredReplicaCount ?? 0}`}
          </BAIText>
          <BAIQuestionIconWithTooltip
            title={t('deployment.events.RecentReplicasDescription')}
          />
        </BAIFlex>
      }
      extra={
        <BAIFlex gap="sm" align="center">
          <AutoUpdateFetchKeyButton
            settingId="deployment-recent-replicas"
            defaultAutoUpdateDelay={10_000}
            size="small"
            loading={deferredFetchKey !== fetchKey}
            value={fetchKey}
            onChange={(key) => updateFetchKey(key)}
          />
          <Link onClick={onViewAll}>{t('dashboard.card.ViewAll')}</Link>
        </BAIFlex>
      }
    >
      {/* A failed poll is retried by the next one, or by the refresh button. */}
      <BAIErrorBoundary resetKeys={[deferredFetchKey]}>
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
