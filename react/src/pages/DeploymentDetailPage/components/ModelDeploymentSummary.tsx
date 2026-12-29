/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelDeploymentSummaryQuery } from '../../../__generated__/ModelDeploymentSummaryQuery.graphql';
import type { ModelDeploymentSummary_deployment$key } from '../../../__generated__/ModelDeploymentSummary_deployment.graphql';
import FolderLink from '../../../components/FolderLink';
import DeploymentEndpointCard from './DeploymentEndpointCard';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAICard,
  BAIFlex,
  BAIMetadataList,
  INITIAL_FETCH_KEY,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

/** The model and the endpoint of a model deployment. Suspends on its model. */
const ModelDeploymentSummary: React.FC<{
  deploymentFrgmt: ModelDeploymentSummary_deployment$key;
  fetchKey: string;
}> = ({ deploymentFrgmt, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment ModelDeploymentSummary_deployment on Deployment {
        entityId
        targetRevisionId
        ...DeploymentEndpointCard_deployment
      }
    `,
    deploymentFrgmt,
  );
  // Its own query: `modelDeployment` answers not found for a general one.
  const { modelDeployment } = useLazyLoadQuery<ModelDeploymentSummaryQuery>(
    graphql`
      query ModelDeploymentSummaryQuery($id: UUID!) {
        modelDeployment(id: $id) @required(action: THROW) {
          currentRevision {
            ...ModelDeploymentSummary_revision @relay(mask: false)
          }
          revisions(limit: 10) {
            items {
              deploymentRevisionId
              ...ModelDeploymentSummary_revision @relay(mask: false)
            }
          }
        }
      }
      fragment ModelDeploymentSummary_revision on ModelRevision {
        id
        modelMountConfig {
          vfolderId
          vfolder {
            id
            entityId
            name
          }
        }
        runtimeVariant {
          id
          name
        }
        revisionPreset {
          id
          name
        }
      }
    `,
    { id: deployment.entityId },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );
  // There is no current revision while the first one is still rolling out.
  const revision =
    modelDeployment.currentRevision ??
    modelDeployment.revisions.items.find(
      (item) =>
        !!deployment.targetRevisionId &&
        item.deploymentRevisionId === deployment.targetRevisionId,
    );
  const mountConfig = revision?.modelMountConfig;
  const fallback = <Text color="secondary">-</Text>;

  return (
    <BAIFlex direction="row" wrap="wrap" gap="md" align="stretch">
      <BAICard
        title={t('deployment.Model')}
        style={{ flex: '1 1 360px', minWidth: 0 }}
      >
        <BAIMetadataList columns={1}>
          <MetadataListItem label={t('deployment.ModelFolder')}>
            {mountConfig?.vfolder ? (
              <FolderLink
                folderId={mountConfig.vfolder.entityId}
                folderName={mountConfig.vfolder.name}
              />
            ) : (
              (mountConfig?.vfolderId ?? fallback)
            )}
          </MetadataListItem>
          <MetadataListItem label={t('deployment.RuntimeVariant')}>
            {revision?.runtimeVariant?.name ?? fallback}
          </MetadataListItem>
          <MetadataListItem label={t('modelStore.Preset')}>
            {revision?.revisionPreset?.name ?? fallback}
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>
      <DeploymentEndpointCard
        deploymentFrgmt={deployment}
        title={t('deployment.Endpoint')}
      />
    </BAIFlex>
  );
};

export default ModelDeploymentSummary;
