/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelDeploymentSummary_deployment$key } from '../../../__generated__/ModelDeploymentSummary_deployment.graphql';
import FolderLink from '../../../components/FolderLink';
import DeploymentEndpointCard from './DeploymentEndpointCard';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import { BAICard, BAIFlex, BAIMetadataList } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/** The model and the endpoint of a model deployment. */
const ModelDeploymentSummary: React.FC<{
  deploymentFrgmt: ModelDeploymentSummary_deployment$key;
}> = ({ deploymentFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment ModelDeploymentSummary_deployment on Deployment {
        currentRevision {
          modelMountConfig {
            vfolderId
            vfolder {
              entityId
              name
            }
          }
          runtimeVariant {
            name
          }
          revisionPreset {
            name
          }
        }
        targetRevision {
          modelMountConfig {
            vfolderId
            vfolder {
              entityId
              name
            }
          }
          runtimeVariant {
            name
          }
          revisionPreset {
            name
          }
        }
        ...DeploymentEndpointCard_deployment
      }
    `,
    deploymentFrgmt,
  );
  // The first revision is still rolling out while there is no current one.
  const revision = deployment.currentRevision ?? deployment.targetRevision;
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
