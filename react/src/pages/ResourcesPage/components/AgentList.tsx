/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AgentListQuery as AgentListQueryType,
  AgentListQuery$data,
} from '../../../__generated__/AgentListQuery.graphql';
import AgentDetailDrawer from '../../../components/AgentDetailDrawer';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import WebMCPAgentListTools from '../../../components/WebMCPAgentListTools';
import { AGENT_NETWORK_STAT_KEYS } from '../../../helper/webuiSettings';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useThemeMode } from '../../../hooks/useThemeMode';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import { Token } from '@lablup/ui-common/Token';
import {
  AgentNodeInList,
  BAIAgentTable,
  BAIColumnType,
  BAIDoubleToken,
  BAIFlex,
  BAIPropertyFilter,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAIUnmountAfterClose,
  tokenColorForStatus,
  filterOutEmpty,
  mergeFilterValues,
} from 'backend.ai-ui';
import { find, isNumber, map, split } from 'lodash-es';
import React, { useState, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

type Agent = NonNullable<
  NonNullable<AgentListQuery$data['agent_nodes']>['edges'][number]
>['node'];

export const AgentListQuery = graphql`
  query AgentListQuery(
    $filter: String
    $order: String
    $offset: Int
    $first: Int
    $before: String
    $after: String
    $last: Int
  ) {
    agent_nodes(
      filter: $filter
      order: $order
      offset: $offset
      first: $first
      after: $after
      before: $before
      last: $last
    ) {
      edges {
        node {
          id
          ...BAIAgentTableFragment
          ...WebMCPAgentListToolsFragment
          ...AgentDetailModalFragment
          ...AgentDetailDrawerFragment
        }
      }
      count
    }
  }
`;

export const AGENT_LIST_DEFAULT_PAGE_SIZE = 10;

export type AgentListState = {
  queryParams: {
    status: string;
    filter: string | null;
    order: string | null;
  };
  tablePaginationOption: { current: number; pageSize: number };
};

// Any value other than ALIVE (including the old `status=TERMINATED` links)
// opens the second tab, which lists LOST, RESTARTING and TERMINATED agents.
const statusTabOf = (status: string) =>
  status === 'ALIVE' ? 'ALIVE' : 'INACTIVE';

export const agentListVariablesOf = ({
  queryParams,
  tablePaginationOption: { current, pageSize },
}: AgentListState): AgentListQueryType['variables'] => ({
  offset: current > 1 ? (current - 1) * pageSize : 0,
  first: pageSize,
  order: queryParams.order || '-first_contact',
  filter: mergeFilterValues([
    queryParams.filter,
    statusTabOf(queryParams.status) === 'ALIVE'
      ? 'status == "ALIVE"'
      : 'status != "ALIVE"',
  ]),
});

interface AgentListProps {
  queryRef: PreloadedQuery<AgentListQueryType>;
  listState: AgentListState;
  onReload: (
    listState: AgentListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const AgentList: React.FC<AgentListProps> = ({
  queryRef,
  listState,
  onReload,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { isDarkMode } = useThemeMode();
  const { showAgentNetworkStats } = useEffectiveLoginConfig();
  const [currentAgentInfo, setCurrentAgentInfo] = useState<Agent | null>();
  const { queryParams, tablePaginationOption } = listState;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;

  // TODO(needs-backend): #11077 AgentV2 has no live_stat or hardware metadata, and agentsV2
  // cannot filter or order by addr, region, version or the timestamps this list offers.
  const { agent_nodes } = usePreloadedQuery<AgentListQueryType>(
    AgentListQuery,
    deferredQueryRef,
  );

  const regionColumn: BAIColumnType<AgentNodeInList> = {
    title: t('agent.Region'),
    key: 'region',
    dataIndex: 'region',
    sorter: true,
    render: (value) => {
      const platformIcon: Record<string, string> = {
        aws: 'aws',
        amazon: 'aws',
        azure: 'azure',
        gcp: 'gcp',
        google: 'gcp',
        nbp: 'nbp',
        naver: 'nbp',
        openstack: 'openstack',
        dgx: 'local',
        local: 'local',
      };
      const regionData = split(value, '/');
      const platform = regionData?.[0];
      const location = regionData?.length > 1 ? regionData[1] : '';
      const icon = platformIcon[platform] ?? 'local';
      const color = platformIcon[platform]
        ? tokenColorForStatus('cloudPlatform', platform)
        : 'yellow';
      return (
        <BAIFlex gap={'xxs'}>
          <img
            alt={value}
            src={`/resources/icons/${icon}.png`}
            style={{
              width: '32px',
              height: '32px',
              filter: isDarkMode && icon === 'local' ? 'invert(1)' : '',
            }}
          />
          {location !== '' ? (
            <BAIDoubleToken
              values={[
                { label: location, color },
                { label: platform, color },
              ]}
            />
          ) : (
            <Token color={color} label={platform} />
          )}
        </BAIFlex>
      );
    },
  };

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AgentList',
  );
  const agentNodes = filterOutEmpty(
    agent_nodes?.edges.map((e) => e?.node) ?? [],
  );

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="sm"
      data-testid="agent-list"
    >
      <BAIFlex justify="between" align="start" wrap="wrap">
        <BAIFlex
          direction="row"
          gap={'sm'}
          align="start"
          style={{ flex: 1 }}
          wrap="wrap"
        >
          <BAISegmentedControl
            value={statusTabOf(queryParams.status)}
            onChange={(value) => {
              onReload({
                queryParams: { ...queryParams, status: value },
                tablePaginationOption: { ...tablePaginationOption, current: 1 },
              });
            }}
          >
            <BAISegmentedControlItem
              value="ALIVE"
              label={t('agent.Connected')}
            />
            <BAISegmentedControlItem
              value="INACTIVE"
              label={t('general.Inactive')}
            />
          </BAISegmentedControl>

          <BAIPropertyFilter
            filterProperties={[
              {
                key: 'id',
                propertyLabel: 'ID',
                type: 'string',
              },
              {
                key: 'addr',
                propertyLabel: t('agent.Endpoint'),
                type: 'string',
              },
              {
                key: 'schedulable',
                propertyLabel: t('agent.Schedulable'),
                type: 'boolean',
                options: [
                  {
                    label: t('general.Enabled'),
                    value: 'true',
                  },
                  {
                    label: t('general.Disabled'),
                    value: 'false',
                  },
                ],
              },
              {
                key: 'scaling_group',
                propertyLabel: t('agent.ResourceGroup'),
                type: 'string',
              },
              {
                key: 'region',
                propertyLabel: t('agent.Region'),
                type: 'string',
              },
              {
                key: 'version',
                propertyLabel: t('agent.Version'),
                type: 'string',
              },
              {
                key: 'first_contact',
                propertyLabel: t('agent.StartsAt'),
                type: 'datetime',
              },
              {
                key: 'status_changed',
                propertyLabel: t('agent.StatusChangedAt'),
                type: 'datetime',
              },
              {
                key: 'lost_at',
                propertyLabel: t('agent.LostAt'),
                type: 'datetime',
              },
            ]}
            value={queryParams.filter || undefined}
            onChange={(value) => {
              onReload({
                queryParams: { ...queryParams, filter: value || null },
                tablePaginationOption: { ...tablePaginationOption, current: 1 },
              });
            }}
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          <AutoUpdateFetchKeyButton
            settingId="agent-list"
            // Heavier cluster-wide query — keep the original ~15s as the
            // fastest option instead of the default set's 5s/10s.
            autoUpdateDelayOptions={[15_000, 30_000, 60_000, 300_000]}
            defaultAutoUpdateDelay={15_000}
            loading={isPending}
            value=""
            onChange={() => {
              onReload(listState, { fetchPolicy: 'network-only' });
            }}
          />
        </BAIFlex>
      </BAIFlex>
      <WebMCPAgentListTools
        agentsFrgmt={agentNodes}
        columnOverrides={columnOverrides}
        page={tablePaginationOption.current}
        pageSize={tablePaginationOption.pageSize}
        total={agent_nodes?.count}
        pending={isPending}
        viewParams={{ tab: 'agents', ...queryParams }}
        openedAgentId={currentAgentInfo?.id}
      />
      <BAIAgentTable
        resizable
        agentsFragment={agentNodes}
        hiddenLiveStatKeys={
          showAgentNetworkStats ? undefined : AGENT_NETWORK_STAT_KEYS
        }
        onClickAgentName={(agent) => {
          const targetAgent = find(
            agent_nodes?.edges,
            (e) => e?.node?.id === agent.id,
          )?.node;
          setCurrentAgentInfo(targetAgent || null);
        }}
        customizeColumns={(baseColumns) =>
          map(baseColumns, (column) =>
            column.key === 'region' ? regionColumn : column,
          )
        }
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          total: agent_nodes?.count || 0,
          current: tablePaginationOption.current,
          onChange: (current, pageSize) => {
            if (isNumber(current) && isNumber(pageSize)) {
              onReload({
                queryParams,
                tablePaginationOption: { current, pageSize },
              });
            }
          },
        }}
        order={queryParams.order}
        onChangeOrder={(order) => {
          onReload({
            queryParams: { ...queryParams, order: order ?? null },
            tablePaginationOption,
          });
        }}
        loading={isPending}
        tableSettings={{
          columnOverrides: columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
      />
      <BAIUnmountAfterClose>
        <AgentDetailDrawer
          agentNodeFrgmt={currentAgentInfo}
          open={!!currentAgentInfo}
          onRequestClose={() => {
            setCurrentAgentInfo(null);
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AgentList;
