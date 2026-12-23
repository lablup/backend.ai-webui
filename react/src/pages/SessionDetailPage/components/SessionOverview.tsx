/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionOverviewFragment$key } from '../../../__generated__/SessionOverviewFragment.graphql';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import {
  BAICard,
  BAIImageNodeSimpleTagV2,
  BAIMetadataList,
  BAISessionAgentIds,
  BAISessionClusterMode,
  BAISessionTypeToken,
  BAIText,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SessionOverview: React.FC<{
  sessionFrgmt: SessionOverviewFragment$key;
}> = ({ sessionFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const session = useFragment(
    graphql`
      fragment SessionOverviewFragment on Session {
        entityId
        priority
        resourceGroup {
          name
        }
        mainKernelGroup {
          imageName
          startupCommand
          image {
            ...BAIImageNodeSimpleTagV2Fragment
          }
        }
        ...BAISessionTypeTokenFragment
        ...BAISessionClusterModeFragment
        ...BAISessionAgentIdsFragment
      }
    `,
    sessionFrgmt,
  );

  return (
    <BAICard title={t('session.ExecutionInfo')}>
      <BAIMetadataList columns={md ? 2 : 1}>
        <MetadataListItem label={t('session.launcher.Environments')}>
          {session.mainKernelGroup?.image ? (
            <BAIImageNodeSimpleTagV2
              imageFrgmt={session.mainKernelGroup.image}
            />
          ) : (
            (session.mainKernelGroup?.imageName ?? '-')
          )}
        </MetadataListItem>
        <MetadataListItem label={t('session.SessionType')}>
          <BAISessionTypeToken sessionFrgmt={session} />
        </MetadataListItem>
        <MetadataListItem label={t('session.ClusterMode')}>
          <BAISessionClusterMode sessionFrgmt={session} showSize />
        </MetadataListItem>
        <MetadataListItem label={t('session.ResourceGroup')}>
          {session.resourceGroup?.name ?? '-'}
        </MetadataListItem>
        <MetadataListItem label={t('session.Agent')}>
          <BAISessionAgentIds sessionFrgmt={session} />
        </MetadataListItem>
        <MetadataListItem label={t('session.SessionId')}>
          <BAIText code copyable ellipsis={{ tooltip: true }}>
            {session.entityId}
          </BAIText>
        </MetadataListItem>
        <MetadataListItem label={t('session.StartupCommand')}>
          {session.mainKernelGroup?.startupCommand ? (
            <BAIText code copyable ellipsis={{ tooltip: true }}>
              {session.mainKernelGroup.startupCommand}
            </BAIText>
          ) : (
            '-'
          )}
        </MetadataListItem>
        <MetadataListItem label={t('session.Priority')}>
          {String(session.priority)}
        </MetadataListItem>
      </BAIMetadataList>
    </BAICard>
  );
};

export default SessionOverview;
