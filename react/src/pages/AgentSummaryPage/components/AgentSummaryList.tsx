/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AgentOrderBy,
  AgentSummaryListQuery,
  ScopedAgentFilter,
} from '../../../__generated__/AgentSummaryListQuery.graphql';
import TableColumnsSettingModal from '../../../components/TableColumnsSettingModal';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useCurrentScope } from '../../../hooks/useCurrentProject';
import { useHiddenColumnKeysSetting } from '../../../hooks/useHiddenColumnKeysSetting';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIProgressWithLabel,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  ResourceTypeIcon,
  combineFilters,
  convertToBinaryUnit,
  toFixedFloorWithoutTrailingZeros,
  useToggle,
  type BAIColumnType,
  type BAIColumnsType,
  type BAITableProps,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleCheck, CircleMinus, RotateCw } from 'lucide-react';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type AgentSummary = NonNullable<
  AgentSummaryListQuery['response']['scopedAgents']
>['items'][number];

interface AgentSummaryListProps {
  containerStyle?: React.CSSProperties;
  // Typed against the table's own forwarding type — since ticket 30-D that is
  // the Astryx engine's props, so no antd declaration is reached.
  tableProps?: Partial<Omit<BAITableProps<AgentSummary>, 'dataSource'>>;
}

const AgentSummaryList: React.FC<AgentSummaryListProps> = ({
  containerStyle,
  tableProps,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const [visibleColumnSettingModal, { toggle: toggleColumnSettingModal }] =
    useToggle();

  const {
    variables,
    order,
    setOrder,
    filter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
    queryOptions,
  } = useBAIOffsetPageStateOnSearchParam<ScopedAgentFilter, AgentOrderBy>({
    current: 1,
    pageSize: 20,
    order: 'name',
    orderFields: ['name'],
  });

  const [{ status }, setQuery] = useQueryStates(
    { status: parseAsString.withDefault('ALIVE') },
    { history: 'replace' },
  );
  // The agents of the current project; without one, those of the domain.
  const { project, domain } = useCurrentScope();

  const queryVariables = {
    ...variables,
    scope: project ?? domain,
    filter: combineFilters<ScopedAgentFilter>([
      filter,
      { status: { equals: status === 'ALIVE' ? 'ALIVE' : 'TERMINATED' } },
    ]),
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AgentSummaryList',
  );

  const { scopedAgents } = useLazyLoadQuery<AgentSummaryListQuery>(
    graphql`
      query AgentSummaryListQuery(
        $scope: AgentScope!
        $limit: Int!
        $offset: Int!
        $filter: ScopedAgentFilter
        $orderBy: [AgentOrderBy!]
      ) {
        scopedAgents(
          scope: $scope
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) {
          items {
            id
            name
            status
            architecture
            schedulable
            resourceGroupId
            resourceGroup {
              name
            }
            resources {
              slotName
              capacity
              used
            }
          }
          totalCount
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const columns: BAIColumnsType<AgentSummary> = [
    {
      title: <>ID</>,
      key: 'name',
      dataIndex: 'name',
      fixed: 'left',
      render: (value) => {
        return (
          <BAIFlex direction="column" align="start">
            <Text>{value}</Text>
          </BAIFlex>
        );
      },
      sorter: true,
    },
    {
      title: t('agent.Architecture'),
      key: 'architecture',
      dataIndex: 'architecture',
    },
    {
      title: t('agent.Allocation'),
      key: 'allocation',
      render: (_value, record) => (
        <BAIFlex direction="column" gap="xxs">
          {_.map(record.resources, (resource) => {
            const key = resource.slotName;
            const capacity = _.toNumber(resource.capacity);
            if (!capacity) return null;
            const percent = _.toFinite(
              (_.toNumber(resource.used) / capacity) * 100,
            );
            const isMem = key === 'mem';
            const digits = key === 'cpu' ? 0 : 2;
            return (
              <BAIFlex
                key={key}
                justify="between"
                style={{ minWidth: 220 }}
                gap="xxs"
              >
                <BAIFlex gap="xxs">
                  <ResourceTypeIcon type={key} />
                  <Text>
                    {isMem
                      ? (convertToBinaryUnit(resource.used, 'g', 0)
                          ?.numberFixed ?? 0)
                      : toFixedFloorWithoutTrailingZeros(resource.used, digits)}
                    /
                    {isMem
                      ? (convertToBinaryUnit(resource.capacity, 'g', 0)
                          ?.numberFixed ?? 0)
                      : toFixedFloorWithoutTrailingZeros(
                          resource.capacity,
                          digits,
                        )}
                  </Text>
                  <Text color="secondary" size="2xs">
                    {isMem ? 'GiB' : mergedResourceSlots?.[key]?.display_unit}
                  </Text>
                </BAIFlex>
                <BAIProgressWithLabel
                  percent={percent}
                  strokeColor={
                    percent > 80
                      ? token('--color-error')
                      : token('--color-success')
                  }
                  width={120}
                  valueLabel={
                    toFixedFloorWithoutTrailingZeros(percent, 1) + ' %'
                  }
                />
              </BAIFlex>
            );
          })}
        </BAIFlex>
      ),
    },
    {
      title: t('general.ResourceGroup'),
      key: 'resourceGroup',
      render: (_value, record) => (
        <Text>{record.resourceGroup?.name ?? record.resourceGroupId}</Text>
      ),
    },
    {
      title: t('agent.Schedulable'),
      key: 'schedulable',
      dataIndex: 'schedulable',
      render: (value) => {
        return (
          <BAIFlex justify="center">
            {value === true ? (
              <CircleCheck
                style={{
                  color: token('--color-success'),
                  fontSize: token('--font-size-xl'),
                }}
                size="1em"
              />
            ) : (
              <CircleMinus
                style={{
                  color: token('--color-text-disabled'),
                  fontSize: token('--font-size-xl'),
                }}
                size="1em"
              />
            )}
          </BAIFlex>
        );
      },
    },
  ];
  const [hiddenColumnKeys, setHiddenColumnKeys] =
    useHiddenColumnKeysSetting('AgentSummaryList');

  return (
    <BAIFlex direction="column" align="stretch" style={containerStyle} gap="sm">
      <BAIFlex justify="between" align="start" gap="xs" wrap="wrap">
        <BAIFlex
          direction="row"
          gap={'sm'}
          align="start"
          style={{ flex: 1 }}
          wrap="wrap"
        >
          <BAISegmentedControl
            value={status}
            onChange={(value) => {
              setQuery({ status: value });
              setTablePaginationOption({ current: 1 });
            }}
          >
            <BAISegmentedControlItem
              value="ALIVE"
              label={t('agent.Connected')}
            />
            <BAISegmentedControlItem
              value="TERMINATED"
              label={t('agent.Terminated')}
            />
          </BAISegmentedControl>

          <BAIGraphQLPropertyFilter<ScopedAgentFilter>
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
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
            }}
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          <IconButton
            label={t('button.Refresh')}
            tooltip={t('button.Refresh')}
            isLoading={queryOptions.fetchKey !== fetchKey}
            onClick={() => updateFetchKey()}
            icon={<RotateCw size="1em" />}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        bordered
        rowKey={'id'}
        dataSource={scopedAgents.items}
        columns={
          _.filter(
            columns,
            (column) => !_.includes(hiddenColumnKeys, _.toString(column?.key)),
          ) as BAIColumnType<AgentSummary>[]
        }
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: scopedAgents.totalCount,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({ current, pageSize });
            }
          },
        }}
        order={order}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
        }}
        tableSettings={{
          columnOverrides: columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        loading={
          deferredQueryVariables !== queryVariables ||
          queryOptions.fetchKey !== fetchKey
        }
        {...tableProps}
      />
      <TableColumnsSettingModal
        open={visibleColumnSettingModal}
        onRequestClose={(values) => {
          values?.selectedColumnKeys &&
            setHiddenColumnKeys(
              _.difference(
                columns.map((column) => _.toString(column.key)),
                values?.selectedColumnKeys,
              ),
            );
          toggleColumnSettingModal();
        }}
        columns={columns}
        hiddenColumnKeys={hiddenColumnKeys}
      />
    </BAIFlex>
  );
};

export default AgentSummaryList;
