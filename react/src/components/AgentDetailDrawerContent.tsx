/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentDetailDrawerContentFragment$key } from '../__generated__/AgentDetailDrawerContentFragment.graphql';
import type { AgentSessionsQuery as AgentSessionsQueryType } from '../__generated__/AgentSessionsQuery.graphql';
import { useSuspendedBackendaiClient } from '../hooks';
import AgentActionButtons from './AgentNodeItems/AgentActionButtons';
import AgentComputePlugins from './AgentNodeItems/AgentComputePlugins';
import AgentResources from './AgentNodeItems/AgentResources';
import AgentSessions, {
  AgentSessionsQuery,
  agentSessionFilter,
} from './AgentNodeItems/AgentSessions';
import AgentStatusBadge from './AgentNodeItems/AgentStatusBadge';
import BAIErrorBoundary from './BAIErrorBoundary';
import ScopedNodeUsageTrend from './ScopedNodeUsageTrend';
import ScopedUsageTrend from './ScopedUsageTrend';
import { Heading } from '@lablup/ui-common/Heading';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Tab, TabList } from '@lablup/ui-common/TabList';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIDoubleBadge,
  BAIFlex,
  BAIIntervalView,
  BAIMetadataList,
  BAISkeleton,
  BAIText,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Check, X } from 'lucide-react';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useQueryLoader } from 'react-relay';

interface AgentDetailDrawerContentProps {
  agentFrgmt?: AgentDetailDrawerContentFragment$key | null;
  /** Time of the latest observed status change. */
  statusChangedAt?: string | null;
  /** Reads the usage trends again when it changes. */
  fetchKey: string;
}

type TabKey = 'resources' | 'sessions';

const AgentDetailDrawerContent: React.FC<AgentDetailDrawerContentProps> = ({
  agentFrgmt,
  statusChangedAt,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const { token } = useTheme();
  const baiClient = useSuspendedBackendaiClient();

  const [activeTabKey, setActiveTabKey] = useState<TabKey>('resources');

  const [sessionsQueryRef, loadSessionsQuery] =
    useQueryLoader<AgentSessionsQueryType>(AgentSessionsQuery);

  const agent = useFragment(
    graphql`
      fragment AgentDetailDrawerContentFragment on Agent {
        entityId
        name
        addr
        status
        schedulable
        firstContactAt
        region
        resourceGroupId
        resourceGroup {
          name
        }
        ...AgentStatusBadgeFragment
        ...AgentComputePluginsFragment
        ...AgentResourcesFragment
        ...AgentActionButtonsFragment
      }
    `,
    agentFrgmt,
  );

  const regionData = _.split(agent?.region || '', '/');

  const isTerminated = agent?.status === 'TERMINATED';

  return (
    <BAIFlex direction="column" gap="lg" align="stretch">
      <BAIFlex justify="between">
        <BAIFlex direction="column" align="start">
          {/* Not an <h3>: Astryx has no copyable Heading, so the legacy
              Title renders as large text with the shared copy control. */}
          <BAIText
            strong
            type={isTerminated ? 'secondary' : undefined}
            copyable
            style={{
              fontSize: 'var(--text-large-size)',
              lineHeight: 'var(--text-large-leading)',
            }}
          >
            {agent?.name}
          </BAIText>
          <BAIText type="secondary" copyable>
            {agent?.addr || ''}
          </BAIText>
        </BAIFlex>
        <AgentActionButtons agentFrgmt={agent} size="lg" />
      </BAIFlex>

      {/* Dropped from the antd original: per-item `span`. Column count is
          `md`-driven (R3). */}
      <BAICard>
        <BAIMetadataList columns={md ? 2 : 1}>
          <MetadataListItem label={t('agent.ResourceGroup')}>
            {agent?.resourceGroup?.name ?? agent?.resourceGroupId}
          </MetadataListItem>
          <MetadataListItem label={t('agent.Region')}>
            <Text>
              {regionData.length > 1
                ? _.join([regionData?.[0], regionData?.[1]], ' / ')
                : regionData?.[0]}
            </Text>
          </MetadataListItem>
          <MetadataListItem label={t('agent.Schedulable')}>
            {agent?.schedulable ? (
              <Check style={{ color: token('--color-success') }} size="1em" />
            ) : (
              <X style={{ color: token('--color-text-disabled') }} size="1em" />
            )}
          </MetadataListItem>
          <MetadataListItem label={t('agent.Status')}>
            <AgentStatusBadge
              agentFrgmt={agent}
              statusChangedAt={statusChangedAt}
            />
          </MetadataListItem>
          <MetadataListItem label={t('agent.ComputePlugins')}>
            <BAIFlex gap="sm" wrap="wrap">
              <AgentComputePlugins agentFrgmt={agent} />
            </BAIFlex>
          </MetadataListItem>
          <MetadataListItem label={t('agent.StartsAt')}>
            <BAIFlex gap="sm">
              <Text>
                {agent?.firstContactAt
                  ? dayjs(agent.firstContactAt).format('lll')
                  : '-'}
              </Text>
              {agent?.status === 'ALIVE' && (
                <BAIIntervalView
                  callback={() => {
                    return baiClient.utils.elapsedTime(
                      agent?.firstContactAt || '',
                      Date.now(),
                    );
                  }}
                  delay={1000}
                  render={(intervalValue) => (
                    <BAIDoubleBadge
                      values={[
                        { label: t('agent.ElapsedTime') },
                        { label: intervalValue },
                      ]}
                    />
                  )}
                />
              )}
            </BAIFlex>
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>

      {agent?.entityId && (
        <>
          <BAIFlex direction="column" gap="sm" align="stretch">
            <BAIFlex gap="sm" align="baseline">
              <Heading level={4}>{t('session.launcher.Node')}</Heading>
              <BAIText type="secondary">
                {t('session.usageTrend.LastHour')}
              </BAIText>
            </BAIFlex>
            <BAIErrorBoundary resetKeys={[fetchKey]}>
              <Suspense fallback={<BAISkeleton />}>
                <ScopedNodeUsageTrend
                  scope={{ agentId: agent.entityId }}
                  fetchKey={fetchKey}
                />
              </Suspense>
            </BAIErrorBoundary>
          </BAIFlex>
          <BAIFlex direction="column" gap="sm" align="stretch">
            <BAIFlex gap="sm" align="baseline">
              <Heading level={4}>{t('webui.menu.Sessions')}</Heading>
              <BAIText type="secondary">
                {t('session.usageTrend.LastHour')}
              </BAIText>
            </BAIFlex>
            <BAIErrorBoundary resetKeys={[fetchKey]}>
              <Suspense fallback={<BAISkeleton />}>
                <ScopedUsageTrend
                  scope={{ agentId: agent.entityId }}
                  fetchKey={fetchKey}
                />
              </Suspense>
            </BAIErrorBoundary>
          </BAIFlex>
        </>
      )}

      {/* antd Tabs → TabList + Tab (MAPPING §4): navigation only, panel is
          self-rendered below. */}
      <TabList
        hasDivider
        value={activeTabKey}
        onChange={(key) => {
          setActiveTabKey(key as TabKey);
          // Lazy-load: the sessions query is not fetched when the drawer
          // opens, only on first activation of the sessions tab.
          if (key === 'sessions' && !sessionsQueryRef && agent?.entityId) {
            loadSessionsQuery(
              {
                id: agent.entityId,
                filter: agentSessionFilter('running'),
                orderBy: [{ createdAt: 'DESC' }],
                limit: 10,
                offset: 0,
              },
              { fetchPolicy: 'store-and-network' },
            );
          }
        }}
      >
        <Tab value="resources" label={t('agent.Resources')} />
        <Tab value="sessions" label={t('webui.menu.Sessions')} />
      </TabList>
      {activeTabKey === 'resources' && (
        <BAIErrorBoundary>
          <AgentResources agentFrgmt={agent} />
        </BAIErrorBoundary>
      )}
      {activeTabKey === 'sessions' && (
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            {sessionsQueryRef && (
              <AgentSessions
                queryRef={sessionsQueryRef}
                onReload={loadSessionsQuery}
              />
            )}
          </Suspense>
        </BAIErrorBoundary>
      )}
    </BAIFlex>
  );
};

export default AgentDetailDrawerContent;
