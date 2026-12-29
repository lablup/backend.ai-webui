/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { GeneralDeploymentSummary_deployment$key } from '../../../__generated__/GeneralDeploymentSummary_deployment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { ExtraMountFolderLink } from '../../../components/DeploymentRevisionDetail';
import { jsonToEntries } from '../../../helper/deploymentRevisionJson';
import { startCommandOf } from '../helper/revisionRun';
import DeploymentEndpointCard from './DeploymentEndpointCard';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAICard,
  BAIFlex,
  BAIImageNodeSimpleTagV2,
  BAIMetadataList,
  BAIText,
} from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/** What a general deployment runs and how to reach it. */
const GeneralDeploymentSummary: React.FC<{
  deploymentFrgmt: GeneralDeploymentSummary_deployment$key;
  fetchKey: string;
}> = ({ deploymentFrgmt, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment GeneralDeploymentSummary_deployment on Deployment {
        currentRevision {
          ...GeneralDeploymentSummary_revision @relay(mask: false)
        }
        targetRevision {
          ...GeneralDeploymentSummary_revision @relay(mask: false)
        }
        ...DeploymentEndpointCard_deployment
      }
      fragment GeneralDeploymentSummary_revision on DeploymentRevision {
        image {
          id
          ...BAIImageNodeSimpleTagV2Fragment
        }
        startupCommand
        environ
        mounts {
          vfolderId
          mountDestination
        }
        ports {
          port
          protocol
        }
        healthCheck {
          path
        }
      }
    `,
    deploymentFrgmt,
  );
  const revision = deployment.currentRevision ?? deployment.targetRevision;
  const command = startCommandOf(revision);
  const ports = (revision?.ports ?? []).map(
    (item) => `${item.port} ${item.protocol}`,
  );
  const healthCheckPath = revision?.healthCheck?.path;
  const mounts = revision?.mounts ?? [];
  const fallback = <Text color="secondary">-</Text>;

  return (
    <BAIFlex direction="row" wrap="wrap" gap="md" align="stretch">
      <BAICard
        title={t('deployment.Execution')}
        style={{ flex: '1 1 360px', minWidth: 0 }}
      >
        <BAIErrorBoundary resetKeys={[fetchKey]}>
          <BAIMetadataList columns={1}>
            <MetadataListItem label={t('deployment.Image')}>
              {revision?.image ? (
                <BAIImageNodeSimpleTagV2 imageFrgmt={revision.image} />
              ) : (
                fallback
              )}
            </MetadataListItem>
            <MetadataListItem label={t('modelService.StartCommand')}>
              {command ? <BAIText code>{command}</BAIText> : fallback}
            </MetadataListItem>
            <MetadataListItem label={t('deployment.Environ')}>
              {jsonToEntries(revision?.environ).length}
            </MetadataListItem>
            <MetadataListItem label={t('deployment.Mounts')}>
              {mounts.length > 0 ? (
                <BAIFlex direction="column" align="start" gap="xxs">
                  {mounts.map((mount, index) =>
                    mount.vfolderId ? (
                      <Suspense
                        key={mount.vfolderId}
                        fallback={
                          <Text color="secondary">{mount.vfolderId}</Text>
                        }
                      >
                        <ExtraMountFolderLink folderId={mount.vfolderId} />
                      </Suspense>
                    ) : (
                      <Text key={index} color="secondary">
                        {mount.mountDestination}
                      </Text>
                    ),
                  )}
                </BAIFlex>
              ) : (
                fallback
              )}
            </MetadataListItem>
          </BAIMetadataList>
        </BAIErrorBoundary>
      </BAICard>
      <DeploymentEndpointCard
        deploymentFrgmt={deployment}
        title={t('deployment.Connection')}
      >
        <MetadataListItem label={t('modelService.Port')}>
          {ports.length > 0 ? ports.join(', ') : fallback}
        </MetadataListItem>
        <MetadataListItem label={t('modelService.HealthCheck')}>
          {healthCheckPath || fallback}
        </MetadataListItem>
      </DeploymentEndpointCard>
    </BAIFlex>
  );
};

export default GeneralDeploymentSummary;
