/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AgentListLostAtQuery } from '../__generated__/AgentListLostAtQuery.graphql';
import type {
  AdminAgentFilter,
  AgentListQuery,
  AgentOrderBy,
} from '../__generated__/AgentListQuery.graphql';
import { useBAIOffsetPageStateOnSearchParam } from '../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { useThemeMode } from '../hooks/useThemeMode';
import AgentDetailDrawer from './AgentDetailDrawer';
import AutoUpdateFetchKeyButton from './AutoUpdateFetchKeyButton';
import WebMCPAgentListTools from './WebMCPAgentListTools';
import { Token } from '@lablup/ui-common/Token';
import {
  AgentInList,
  BAIAgentTable,
  BAIColumnType,
  BAIDoubleToken,
  BAIFlex,
  BAIFlexProps,
  BAIGraphQLPropertyFilter,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITableProps,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  combineFilters,
  tokenColorForStatus,
  useControllableValue,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { useState, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface AgentListProps {
  // `BAITableProps` keeps the antd-SHAPED contract (`dataSource`, not Astryx's
  // `data`) on purpose — that is the ticket-25 migration seam. Since ticket
  // 30-D it is an alias of the Astryx engine's own props type, and no antd
  // declaration is reached (MAPPING §6).
  tableProps?: Omit<BAITableProps<AgentInList>, 'dataSource'>;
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
  const [currentAgentId, setCurrentAgentId] = useState<string | null>(null);
  const [{ status }, setQueryParams] = useQueryStates({
    status: parseAsString.withDefault('ALIVE'),
  });

  const {
    variables,
    order,
    setOrder,
    filter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIOffsetPageStateOnSearchParam<AdminAgentFilter, AgentOrderBy>({
    pageSize: 10,
    order: '-firstContactAt',
    orderFields: ['name', 'firstContactAt'],
  });

  const [fetchKey, setFetchKey] = useControllableValue(otherProps, {
    valuePropName: 'fetchKey',
    trigger: 'onChangeFetchKey',
    defaultValue: INITIAL_FETCH_KEY,
  });

  // Any value other than ALIVE (including the old `status=TERMINATED` links)
  // opens the second tab, which lists LOST, RESTARTING and TERMINATED agents.
  const statusTab = status === 'ALIVE' ? 'ALIVE' : 'INACTIVE';
  const statusFilter: AdminAgentFilter =
    statusTab === 'ALIVE'
      ? { status: { equals: 'ALIVE' } }
      : { status: { notEquals: 'ALIVE' } };

  const queryVariables = {
    ...variables,
    filter: combineFilters<AdminAgentFilter>([filter, statusFilter]),
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const queryOptions = {
    fetchKey: deferredFetchKey,
    fetchPolicy:
      deferredFetchKey === INITIAL_FETCH_KEY
        ? ('store-and-network' as const)
        : ('network-only' as const),
  };

  const updateFetchKey = () => {
    setFetchKey(() => new Date().toISOString());
  };

  const { adminAgents } = useLazyLoadQuery<AgentListQuery>(
    graphql`
      query AgentListQuery(
        $limit: Int!
        $offset: Int!
        $filter: AdminAgentFilter
        $orderBy: [AgentOrderBy!]
      ) {
        adminAgents(
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) {
          items {
            id
            entityId
            ...BAIAgentTableFragment
            ...WebMCPAgentListToolsFragment
          }
          totalCount
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  // The agent has no lost time field: the latest `lost` observation of each
  // agent on the page comes from the transition history. A page of 100
  // records may leave an agent without an entry.
  const agentIds = _.map(adminAgents.items, 'entityId');
  const lostHistories = useLazyLoadQuery<AgentListLostAtQuery>(
    graphql`
      query AgentListLostAtQuery($agentIds: [UUID!]!, $skip: Boolean!) {
        adminTransitionHistories(
          filter: {
            targetType: { equals: "agent" }
            targetId: { in: $agentIds }
            category: { equals: OBSERVED_STATE }
            toState: { iEquals: "lost" }
          }
          limit: 100
        ) @skip(if: $skip) {
          items {
            targetId
            createdAt
          }
        }
      }
    `,
    { agentIds, skip: agentIds.length === 0 },
    queryOptions,
  );
  // The records are ordered newest first, so the first one of an agent wins.
  const lostAtByAgentId: Record<string, string> = {};
  _.forEach(lostHistories.adminTransitionHistories?.items, (history) => {
    lostAtByAgentId[history.targetId] ??= history.createdAt;
  });

  const regionColumn: BAIColumnType<AgentInList> = {
    title: t('agent.Region'),
    key: 'region',
    dataIndex: 'region',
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
      const regionData = _.split(value, '/');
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

          <BAIGraphQLPropertyFilter<AdminAgentFilter>
            filterProperties={[
              {
                key: 'name',
                propertyLabel: 'ID',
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
                key: 'resourceGroupId',
                propertyLabel: t('agent.ResourceGroup'),
                type: 'uuid',
              },
              {
                key: 'region',
                propertyLabel: t('agent.Region'),
                type: 'string',
              },
              {
                key: 'architecture',
                propertyLabel: t('agent.Architecture'),
                type: 'string',
              },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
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
          agentsFrgmt={adminAgents.items}
          columnOverrides={columnOverrides}
          lostAtByAgentId={lostAtByAgentId}
          page={tablePaginationOption.current}
          pageSize={tablePaginationOption.pageSize}
          total={adminAgents.totalCount}
          pending={deferredQueryVariables !== queryVariables}
          viewParams={{ tab: 'agents', status, order }}
          openedAgentId={currentAgentId}
        />
      )}
      <BAIAgentTable
        resizable
        agentsFragment={adminAgents.items}
        lostAtByAgentId={lostAtByAgentId}
        onClickAgentName={(agent) => {
          setCurrentAgentId(agent.entityId);
        }}
        customizeColumns={(baseColumns) =>
          _.map(baseColumns, (column) =>
            column.key === 'region' ? regionColumn : column,
          )
        }
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          total: adminAgents.totalCount,
          current: tablePaginationOption.current,
          onChange: (current, pageSize) => {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({
                current,
                pageSize,
              });
            }
          },
        }}
        order={order}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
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
          agentId={currentAgentId}
          open={!!currentAgentId}
          onRequestClose={() => {
            setCurrentAgentId(null);
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AgentList;
