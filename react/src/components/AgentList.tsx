/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AgentListQuery,
  AgentListQuery$data,
  AgentListQuery$variables,
} from '../__generated__/AgentListQuery.graphql';
import { AGENT_NETWORK_STAT_KEYS } from '../helper/webuiSettings';
import { useBAIPaginationOptionStateOnSearchParam } from '../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useThemeMode } from '../hooks/useThemeMode';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import AgentDetailDrawer from './AgentDetailDrawer';
import AutoUpdateFetchKeyButton from './AutoUpdateFetchKeyButton';
import WebMCPAgentListTools from './WebMCPAgentListTools';
import { Token } from '@lablup/ui-common/Token';
import {
  AgentNodeInList,
  BAIAgentTable,
  BAIColumnType,
  BAIDoubleToken,
  BAIFlex,
  BAIFlexProps,
  BAIPropertyFilter,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITableProps,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  tokenColorForStatus,
  filterOutEmpty,
  mergeFilterValues,
  useControllableValue,
} from 'backend.ai-ui';
import { find, isNumber, map, split } from 'lodash-es';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { useState, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type Agent = NonNullable<
  NonNullable<AgentListQuery$data['agent_nodes']>['edges'][number]
>['node'];

interface AgentListProps {
  // `BAITableProps` keeps the antd-SHAPED contract (`dataSource`, not Astryx's
  // `data`) on purpose — that is the ticket-25 migration seam. Since ticket
  // 30-D it is an alias of the Astryx engine's own props type, and no antd
  // declaration is reached (MAPPING §6).
  tableProps?: Omit<BAITableProps<AgentNodeInList>, 'dataSource'>;
  headerProps?: BAIFlexProps;
  fetchKey?: string;
  onChangeFetchKey?: (key: string) => void;
  /** Register the WebMCP agent tools; only the agent page owns them. */
  registerWebMCPTools?: boolean;
}

const AgentList: React.FC<AgentListProps> = ({
  tableProps,
  headerProps,
  registerWebMCPTools,
  ...otherProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { isDarkMode } = useThemeMode();
  const { showAgentNetworkStats } = useEffectiveLoginConfig();
  const [currentAgentInfo, setCurrentAgentInfo] = useState<Agent | null>();
  const [queryParams, setQueryParams] = useQueryStates({
    status: parseAsString.withDefault('ALIVE'),
    filter: parseAsString,
    order: parseAsString,
  });

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionStateOnSearchParam({
    current: 1,
    pageSize: 10,
  });

  const [fetchKey, setFetchKey] = useControllableValue(otherProps, {
    valuePropName: 'fetchKey',
    trigger: 'onChangeFetchKey',
    defaultValue: INITIAL_FETCH_KEY,
  });

  // Any value other than ALIVE (including the old `status=TERMINATED` links)
  // opens the second tab, which lists LOST, RESTARTING and TERMINATED agents.
  const statusTab = queryParams.status === 'ALIVE' ? 'ALIVE' : 'INACTIVE';
  const statusFilter =
    statusTab === 'ALIVE' ? 'status == "ALIVE"' : 'status != "ALIVE"';

  const queryVariables: AgentListQuery$variables = {
    offset: baiPaginationOption.offset,
    first: baiPaginationOption.limit,
    order: queryParams.order || '-first_contact',
    filter: mergeFilterValues([queryParams.filter, statusFilter]),
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = useDeferredValue(fetchKey);

  const updateFetchKey = () => {
    setFetchKey(() => new Date().toISOString());
  };

  // TODO(needs-backend): #11077 AgentV2 has no live_stat or hardware metadata, and agentsV2
  // cannot filter or order by addr, region, version or the timestamps this list offers.
  const { agent_nodes } = useLazyLoadQuery<AgentListQuery>(
    graphql`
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
    `,
    deferredQueryVariables,
    {
      fetchKey: deferredFetchKey,
      fetchPolicy:
        deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
    },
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
      <BAIFlex justify="between" align="start" wrap="wrap" {...headerProps}>
        <BAIFlex
          direction="row"
          gap={'sm'}
          align="start"
          style={{ flex: 1 }}
          wrap="wrap"
        >
          <BAISegmentedControl
            value={statusTab}
            onChange={(value) => {
              setQueryParams({ status: value });
              setTablePaginationOption({ current: 1 });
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
              setQueryParams({ filter: value || null });
              setTablePaginationOption({ current: 1 });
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
            loading={
              deferredFetchKey !== fetchKey ||
              deferredQueryVariables !== queryVariables
            }
            value={fetchKey}
            onChange={() => {
              updateFetchKey();
            }}
          />
        </BAIFlex>
      </BAIFlex>
      {registerWebMCPTools && (
        <WebMCPAgentListTools
          agentsFrgmt={agentNodes}
          columnOverrides={columnOverrides}
          page={tablePaginationOption.current}
          pageSize={tablePaginationOption.pageSize}
          total={agent_nodes?.count}
          pending={deferredQueryVariables !== queryVariables}
          viewParams={{ tab: 'agents', ...queryParams }}
          openedAgentId={currentAgentInfo?.id}
        />
      )}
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
              setTablePaginationOption({
                current,
                pageSize,
              });
            }
          },
        }}
        order={queryParams.order}
        onChangeOrder={(order) => {
          setQueryParams({ order });
        }}
        loading={
          deferredQueryVariables !== queryVariables ||
          deferredFetchKey !== fetchKey
        }
        tableSettings={{
          columnOverrides: columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        {...tableProps}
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
