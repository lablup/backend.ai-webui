/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelDeploymentModelMetadataQuery } from '../../../__generated__/ModelDeploymentModelMetadataQuery.graphql';
import FolderLink from '../../../components/FolderLink';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import { BAIMetadataList, INITIAL_FETCH_KEY } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The model rows of a model deployment. Suspends on its model deployment. */
const ModelDeploymentModelMetadata: React.FC<{
  deploymentId: string;
  targetRevisionId: string | null | undefined;
  fetchKey: string;
}> = ({ deploymentId, targetRevisionId, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  // Its own query: `modelDeployment` answers not found for a general one.
  const { modelDeployment } =
    useLazyLoadQuery<ModelDeploymentModelMetadataQuery>(
      graphql`
        query ModelDeploymentModelMetadataQuery($id: UUID!) {
          modelDeployment(id: $id) @required(action: THROW) {
            currentRevision {
              ...ModelDeploymentModelMetadata_revision @relay(mask: false)
            }
            revisions(limit: 10) {
              items {
                deploymentRevisionId
                ...ModelDeploymentModelMetadata_revision @relay(mask: false)
              }
            }
          }
        }
        fragment ModelDeploymentModelMetadata_revision on ModelRevision {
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
      { id: deploymentId },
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
        !!targetRevisionId && item.deploymentRevisionId === targetRevisionId,
    );
  const mountConfig = revision?.modelMountConfig;
  const fallback = <Text color="secondary">-</Text>;

  return (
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
  );
};

export default ModelDeploymentModelMetadata;
