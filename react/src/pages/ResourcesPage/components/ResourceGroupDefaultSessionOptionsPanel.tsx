/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupDefaultSessionOptionsPanelFragment$key } from '../../../__generated__/ResourceGroupDefaultSessionOptionsPanelFragment.graphql';
import { ResourceGroupDefaultSessionOptionsPanelQuery } from '../../../__generated__/ResourceGroupDefaultSessionOptionsPanelQuery.graphql';
import { ResourceNumbersOfSession } from '../../../components/ResourceNumbersOfSession';
import { ResourceAllocationFormValue } from '../../../components/SessionFormItems/ResourceAllocationFormItems';
import { formatDuration } from '../../../helper';
import { getSchedulingProfilePath } from '../../../helper/schedulingProfilePath';
import ResourceGroupDefaultSessionOptionsModal from './ResourceGroupDefaultSessionOptionsModal';
import ResourceGroupOptionsSection from './ResourceGroupOptionsSection';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIImageNodeSimpleTagV2,
  BAILink,
  BAIMetadataList,
  BAIText,
  BAIUnmountAfterClose,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface ResourceGroupDefaultSessionOptionsPanelContentProps {
  resourceGroupFrgmt: ResourceGroupDefaultSessionOptionsPanelFragment$key;
}

const bytesToSizeExpr = (bytes: number) => {
  const gib = bytes / 1024 ** 3;
  return Number.isInteger(gib)
    ? `${gib}g`
    : `${Math.round(bytes / 1024 ** 2)}m`;
};

const ResourceGroupDefaultSessionOptionsPanelContent: React.FC<
  ResourceGroupDefaultSessionOptionsPanelContentProps
> = ({ resourceGroupFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const [isEditing, setIsEditing] = useState(false);

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupDefaultSessionOptionsPanelFragment on ResourceGroup {
        schedulingProfile {
          entityId
          name
          defaultPriority
          defaultIsPreemptible
          defaultAgentSelectionPolicy
          handlerOptions
        }
        sessionProfile {
          name
          clusterMode
          kernel {
            sharedMemory
            resources {
              slotName
              quantity
            }
            startupCommand
            bootstrapScript
            batchTimeoutSeconds
            image {
              ...BAIImageNodeSimpleTagV2Fragment
            }
          }
        }
        ...ResourceGroupDefaultSessionOptionsModalFragment
      }
    `,
    resourceGroupFrgmt,
  );
  const scheduling = resourceGroup.schedulingProfile;
  const sessionProfile = resourceGroup.sessionProfile;
  const kernel = sessionProfile?.kernel;

  const agentSelectionLabel = {
    STRICT: t('resourceGroup.AgentSelectionStrict'),
    PREFERRED: t('resourceGroup.AgentSelectionPreferred'),
  } as Record<string, string>;
  const clusterModeLabel = {
    SINGLE_NODE: t('session.launcher.SingleNode'),
    MULTI_NODE: t('session.launcher.MultiNode'),
  } as Record<string, string>;
  // Same shape the session drawer feeds `ResourceNumbersOfSession`: slot name
  // → amount, `mem` in bytes.
  const specResource = {
    ..._.fromPairs(
      _.map(kernel?.resources, (entry) => [
        entry.slotName,
        entry.slotName === 'cpu'
          ? parseFloat(String(entry.quantity))
          : String(entry.quantity),
      ]),
    ),
    ...(_.isNil(kernel?.sharedMemory)
      ? {}
      : { shmem: bytesToSizeExpr(kernel.sharedMemory) }),
  } as ResourceAllocationFormValue['resource'];
  const handlerOptionsText = _.isEmpty(scheduling?.handlerOptions)
    ? null
    : JSON.stringify(scheduling?.handlerOptions, null, 2);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <ResourceGroupOptionsSection
        title={`${t('resourceGroup.SessionProfile')}: ${sessionProfile?.name ?? '-'}`}
        onEdit={sessionProfile ? () => setIsEditing(true) : undefined}
      >
        {sessionProfile ? (
          <BAIMetadataList columns={md ? 2 : 1}>
            <MetadataListItem label={t('session.launcher.Environments')}>
              {kernel?.image ? (
                <BAIImageNodeSimpleTagV2 imageFrgmt={kernel.image} />
              ) : (
                '-'
              )}
            </MetadataListItem>
            <MetadataListItem label={t('session.ClusterMode')}>
              {sessionProfile.clusterMode
                ? (clusterModeLabel[sessionProfile.clusterMode] ??
                  sessionProfile.clusterMode)
                : '-'}
            </MetadataListItem>
            <MetadataListItem label={t('session.launcher.ResourceAllocation')}>
              {_.isEmpty(kernel?.resources) ? (
                '-'
              ) : (
                <BAIFlex gap="sm" wrap="wrap" align="center">
                  <ResourceNumbersOfSession
                    resource={specResource}
                    showDividers
                  />
                </BAIFlex>
              )}
            </MetadataListItem>
            <MetadataListItem
              label={t('adminDeploymentPreset.BootstrapScript')}
            >
              {kernel?.bootstrapScript ? (
                <Text type="code" maxLines={3}>
                  {kernel.bootstrapScript}
                </Text>
              ) : (
                '-'
              )}
            </MetadataListItem>
            <MetadataListItem
              label={t('session.launcher.BatchJobTimeoutDuration')}
            >
              {_.isNil(kernel?.batchTimeoutSeconds)
                ? '-'
                : formatDuration(
                    dayjs.duration(kernel.batchTimeoutSeconds, 's'),
                    t,
                  )}
            </MetadataListItem>
            <MetadataListItem label={t('session.launcher.StartUpCommand')}>
              {kernel?.startupCommand ? (
                <Text type="code" maxLines={3}>
                  {kernel.startupCommand}
                </Text>
              ) : (
                '-'
              )}
            </MetadataListItem>
          </BAIMetadataList>
        ) : (
          <BAIText type="secondary">
            {t('resourceGroup.NoSessionProfile')}
          </BAIText>
        )}
      </ResourceGroupOptionsSection>
      <ResourceGroupOptionsSection
        title={`${t('resourceGroup.SchedulingProfile')}: ${scheduling?.name ?? '-'}`}
        extra={
          scheduling ? (
            <BAILink
              to={getSchedulingProfilePath(scheduling.entityId, 'session')}
            >
              {t('schedulingProfile.EditInProfile')}
            </BAILink>
          ) : null
        }
      >
        <BAIMetadataList columns={md ? 2 : 1}>
          <MetadataListItem label={t('session.Priority')}>
            {scheduling?.defaultPriority ?? '-'}
          </MetadataListItem>
          <MetadataListItem label={t('resourceGroup.Preemptible')}>
            {_.isNil(scheduling?.defaultIsPreemptible)
              ? '-'
              : scheduling.defaultIsPreemptible
                ? t('general.Enabled')
                : t('general.Disabled')}
          </MetadataListItem>
          <MetadataListItem label={t('resourceGroup.AgentSelectionPolicy')}>
            {scheduling?.defaultAgentSelectionPolicy
              ? (agentSelectionLabel[scheduling.defaultAgentSelectionPolicy] ??
                scheduling.defaultAgentSelectionPolicy)
              : '-'}
          </MetadataListItem>
          <MetadataListItem label={t('resourceGroup.HandlerOptions')}>
            {handlerOptionsText ? (
              <Text type="code" maxLines={6}>
                {handlerOptionsText}
              </Text>
            ) : (
              '-'
            )}
          </MetadataListItem>
        </BAIMetadataList>
      </ResourceGroupOptionsSection>
      <BAIUnmountAfterClose>
        <ResourceGroupDefaultSessionOptionsModal
          open={isEditing}
          resourceGroupFrgmt={resourceGroup}
          onRequestClose={() => setIsEditing(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

const ResourceGroupDefaultSessionOptionsPanel: React.FC<{
  resourceGroupId: string;
  fetchKey: string;
}> = ({ resourceGroupId, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const { resourceGroup } =
    useLazyLoadQuery<ResourceGroupDefaultSessionOptionsPanelQuery>(
      graphql`
        query ResourceGroupDefaultSessionOptionsPanelQuery($id: UUID!) {
          resourceGroup(id: $id) {
            ...ResourceGroupDefaultSessionOptionsPanelFragment
          }
        }
      `,
      { id: resourceGroupId },
      { fetchPolicy: 'store-and-network', fetchKey },
    );

  return resourceGroup ? (
    <ResourceGroupDefaultSessionOptionsPanelContent
      resourceGroupFrgmt={resourceGroup}
    />
  ) : (
    <EmptyState
      title={t('resourceGroup.FailedToLoadDefaultOptions')}
      isCompact
    />
  );
};

export default ResourceGroupDefaultSessionOptionsPanel;
