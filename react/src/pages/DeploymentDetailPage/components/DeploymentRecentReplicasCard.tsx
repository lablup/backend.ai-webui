/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRecentReplicasCard_deployment$key } from '../../../__generated__/DeploymentRecentReplicasCard_deployment.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { ProjectContextOrNull } from '../../../types/projectContext';
import { countAvailableReplicas } from '../helper/availableReplicas';
import DeploymentRecentReplicaList from './DeploymentRecentReplicaList';
import { Heading } from '@lablup/ui-common/Heading';
import { Link } from '@lablup/ui-common/Link';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  BAIText,
  INITIAL_FETCH_KEY,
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
  /** Changes when the page's refresh button is pressed; the list is read again. */
  refreshKey?: string;
}

const DeploymentRecentReplicasCard: React.FC<
  DeploymentRecentReplicasCardProps
> = ({ deploymentFrgmt, deploymentId, project, onViewAll, refreshKey }) => {
  const { t } = useTranslation();
  // The list query spreads this fragment too, so the card's own refresh keeps
  // the count in step with the rows.
  const deployment = useFragment(
    graphql`
      fragment DeploymentRecentReplicasCard_deployment on ModelDeployment {
        replicaState {
          desiredReplicaCount
        }
        # The summary's Replicas count (helper/availableReplicas).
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
          fieldId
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
          fieldId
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
  const availableReplicas = countAvailableReplicas({
    healthyCount: deployment.healthyReplicas?.count ?? 0,
    uncheckedCount: deployment.uncheckedReplicas?.count ?? 0,
    uncheckedRevisionIds: (deployment.uncheckedReplicas?.edges ?? []).map(
      (edge) => edge.node.revisionId,
    ),
    revisions: [
      deployment.currentRevision,
      deployment.deployingRevision,
    ].flatMap((revision) =>
      revision
        ? [
            {
              fieldId: revision.fieldId,
              hasHealthCheck: !!revision.modelDefinition?.models?.some(
                (model) => model?.service?.healthCheck?.enable,
              ),
            },
          ]
        : [],
    ),
  });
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
            loading={deferredFetchKey !== listKey}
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
