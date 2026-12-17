import {
  BAIAgentTableFragment$data,
  BAIAgentTableFragment$key,
} from '../../__generated__/BAIAgentTableFragment.graphql';
import {
  badgeVariantForStatus,
  convertToBinaryUnit,
  toFixedFloorWithoutTrailingZeros,
} from '../../helper';
import { useBAILogger } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIAlertIconWithTooltip from '../BAIAlertIconWithTooltip';
import BAIDoubleBadge from '../BAIDoubleBadge';
import BAIDoubleToken from '../BAIDoubleToken';
import BAIFlex from '../BAIFlex';
import BAIIntervalView from '../BAIIntervalView';
import BAILink from '../BAILink';
import BAIProgressWithLabel from '../BAIProgressWithLabel';
import { ResourceTypeIcon } from '../BAIResourceNumberWithIcon';
import {
  BAIColumnType,
  BAIColumnsType,
  BAITable,
  BAITableProps,
} from '../Table';
import {
  ResourceSlotName,
  useBAIResourceSlots,
  useConnectedBAIClient,
} from '../provider';
import { Badge } from '@lablup/ui-common/Badge';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { CircleCheck, CircleMinus } from 'lucide-react';
import type { ErrorInfo } from 'react';
import {
  ErrorBoundary,
  type ErrorBoundaryPropsWithRender,
} from 'react-error-boundary';
import { graphql, useFragment } from 'react-relay';

export type AgentInList = NonNullable<
  NonNullable<BAIAgentTableFragment$data>[number]
>;

// Keys of the v2 `AgentOrderBy` input the table sorts by.
export const availableAgentSorterKeys = ['name', 'firstContactAt'] as const;

export const availableAgentSorterValues = [
  ...availableAgentSorterKeys,
  ...availableAgentSorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableAgentSorterKeys, key);
};

const CellErrorBoundary: React.FC<
  Omit<ErrorBoundaryPropsWithRender, 'fallbackRender'>
> = ({ children, ...errorBoundaryProps }) => {
  'use memo';
  const { t } = useBAIi18n();
  const { logger } = useBAILogger();
  return (
    <ErrorBoundary
      onError={(error: unknown, info: ErrorInfo) =>
        logger.error(
          '[BAIAgentTable] Cell render failed:',
          error,
          info.componentStack,
        )
      }
      fallbackRender={() => (
        <BAIAlertIconWithTooltip
          type="error"
          title={t('comp:AgentTable.FailedToLoadCellData')}
        />
      )}
      {...errorBoundaryProps}
    >
      {children}
    </ErrorBoundary>
  );
};

const AllocationCell: React.FC<{
  resources: AgentInList['resources'];
}> = ({ resources }) => {
  'use memo';
  const { token } = useTheme();
  const { mergedResourceSlots } = useBAIResourceSlots();
  return (
    <BAIFlex direction="column" gap="xxs">
      {_.map(resources, (resource) => {
        const key = resource.slotName as ResourceSlotName;
        const capacity = _.toNumber(resource.capacity);
        const used = _.toNumber(resource.used);
        if (!capacity) return null;
        const percent = _.toFinite((used / capacity) * 100);
        const usedLabel =
          key === 'mem'
            ? `${convertToBinaryUnit(resource.used, 'g', 0)?.numberFixed ?? 0}`
            : toFixedFloorWithoutTrailingZeros(
                resource.used,
                key === 'cpu' ? 0 : 2,
              );
        const capacityLabel =
          key === 'mem'
            ? `${convertToBinaryUnit(resource.capacity, 'g', 0)?.numberFixed ?? 0}`
            : toFixedFloorWithoutTrailingZeros(
                resource.capacity,
                key === 'cpu' ? 0 : 2,
              );
        return (
          <BAIFlex
            key={key}
            justify="between"
            style={{ width: '100%' }}
            gap={'xs'}
          >
            <BAIFlex gap="xxs">
              <ResourceTypeIcon type={key} />
              <Text>
                {usedLabel}
                &nbsp;/&nbsp;
                {capacityLabel}
              </Text>
              <Text
                color="secondary"
                style={{ fontSize: token('--spacing-2') }}
              >
                {key === 'mem' ? 'GiB' : mergedResourceSlots[key]?.display_unit}
              </Text>
            </BAIFlex>
            <BAIProgressWithLabel
              percent={percent}
              strokeColor={
                percent > 80 ? token('--color-error') : token('--color-success')
              }
              width={120}
              valueLabel={toFixedFloorWithoutTrailingZeros(percent, 1) + ' %'}
            />
          </BAIFlex>
        );
      })}
    </BAIFlex>
  );
};

const StatusCell: React.FC<{
  value: string | null | undefined;
  record: AgentInList;
}> = ({ value, record }) => {
  'use memo';
  const cuda = _.find(record?.computePlugins, { pluginName: 'cuda' });
  const parsedCuda: { version?: string; cuda_version?: string } | null = cuda
    ? JSON.parse(cuda.value || '{}')
    : null;
  const hasFractionalGPU = _.some(
    record?.resources,
    (resource) => resource.slotName === 'cuda.shares',
  );
  return (
    <BAIFlex direction="column" gap="xxs" align="start">
      <BAIDoubleBadge
        values={[
          { label: 'Agent' },
          {
            label: record?.version || '',
            variant: badgeVariantForStatus('agent', value),
          },
        ]}
      />
      {value && value !== 'ALIVE' ? (
        <Badge variant={badgeVariantForStatus('agent', value)} label={value} />
      ) : null}
      {parsedCuda ? (
        <>
          {parsedCuda.cuda_version ? (
            <BAIDoubleToken
              values={[
                { label: 'CUDA' },
                {
                  label: parsedCuda.cuda_version,
                  color: 'green',
                },
              ]}
            />
          ) : (
            <Token color="green" label="CUDA Disabled" />
          )}
          <BAIDoubleToken
            values={[
              { label: 'CUDA Plugin' },
              {
                label: parsedCuda.version ?? '',
                color: 'blue',
              },
            ]}
          />
          {hasFractionalGPU ? (
            <Token color="blue" label="Fractional GPU™" />
          ) : null}
        </>
      ) : null}
    </BAIFlex>
  );
};

export interface BAIAgentTableProps extends Omit<
  BAITableProps<any>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  agentsFragment: BAIAgentTableFragment$key;
  onClickAgentName?: (agent: AgentInList) => void;
  onChangeOrder?: (
    order: (typeof availableAgentSorterValues)[number] | undefined,
  ) => void;
  customizeColumns?: (
    baseColumns: BAIColumnType<AgentInList>[],
  ) => BAIColumnType<AgentInList>[];
  /**
   * The time of the latest `lost` observation, keyed by the agent `entityId`.
   * The agent has no lost time field: the caller reads it from the transition
   * history. Without an entry the Lost At column shows `-`.
   */
  lostAtByAgentId?: Readonly<Record<string, string | null | undefined>>;
}

const BAIAgentTable: React.FC<BAIAgentTableProps> = ({
  agentsFragment,
  onClickAgentName,
  onChangeOrder,
  customizeColumns,
  lostAtByAgentId,
  ...tableProps
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const { token } = useTheme();
  const baiClient = useConnectedBAIClient();

  const agents = useFragment(
    graphql`
      fragment BAIAgentTableFragment on Agent @relay(plural: true) {
        id
        entityId
        name
        addr
        region
        architecture
        firstContactAt
        status
        version
        schedulable
        resourceGroupId
        resourceGroup {
          name
        }
        computePlugins {
          pluginName
          value
        }
        resources {
          slotName
          capacity
          used
        }
      }
    `,
    agentsFragment,
  );

  const columns: BAIColumnsType<AgentInList> = [
    {
      title: <>ID / {t('comp:AgentTable.Endpoint')}</>,
      key: 'name',
      dataIndex: 'name',
      fixed: 'left',
      render: (value, record) => {
        return (
          <BAIFlex direction="column" align="start">
            {onClickAgentName ? (
              <BAILink
                type="hover"
                onClick={() => {
                  onClickAgentName(record);
                }}
              >
                {value}
              </BAILink>
            ) : (
              <Text>{value}</Text>
            )}
            <Text color="secondary">{record?.addr}</Text>
          </BAIFlex>
        );
      },
      sorter: isEnableSorter('name'),
    },
    {
      title: t('comp:AgentTable.Region'),
      key: 'region',
      dataIndex: 'region',
    },
    {
      title: t('comp:AgentTable.Architecture'),
      key: 'architecture',
      dataIndex: 'architecture',
    },
    {
      title: t('comp:AgentTable.Version'),
      key: 'version',
      dataIndex: 'version',
      // The status cell already prints the version.
      defaultHidden: true,
    },
    {
      title: t('comp:AgentTable.Starts'),
      key: 'firstContactAt',
      dataIndex: 'firstContactAt',
      render: (value, record) => {
        return (
          <BAIFlex direction="column" align="start">
            <Text>{value ? dayjs(value).format('ll LTS') : '-'}</Text>
            {value && record?.status === 'ALIVE' && (
              <BAIIntervalView
                callback={() => {
                  return baiClient.utils.elapsedTime(value, Date.now());
                }}
                delay={1000}
                render={(intervalValue) => (
                  <BAIDoubleBadge
                    values={[
                      { label: t('comp:AgentTable.Running') },
                      { label: intervalValue },
                    ]}
                  />
                )}
              />
            )}
          </BAIFlex>
        );
      },
      sorter: isEnableSorter('firstContactAt'),
    },
    {
      title: t('comp:AgentTable.LostAt'),
      key: 'lostAt',
      defaultHidden: true,
      render: (_value, record) => {
        const lostAt = lostAtByAgentId?.[record.entityId];
        return <Text>{lostAt ? dayjs(lostAt).format('ll LTS') : '-'}</Text>;
      },
    },
    {
      title: t('comp:AgentTable.Allocation'),
      key: 'allocation',
      render: (_value, record) => (
        <CellErrorBoundary resetKeys={[record?.resources]}>
          <AllocationCell resources={record.resources} />
        </CellErrorBoundary>
      ),
    },
    {
      title: t('comp:AgentTable.ResourceGroup'),
      key: 'resourceGroup',
      render: (_value, record) => (
        <Text>{record?.resourceGroup?.name ?? record?.resourceGroupId}</Text>
      ),
    },
    {
      title: t('comp:AgentTable.Status'),
      key: 'status',
      dataIndex: 'status',
      render: (value, record) => (
        <CellErrorBoundary
          resetKeys={[value, record?.computePlugins, record?.resources]}
        >
          <StatusCell value={value} record={record} />
        </CellErrorBoundary>
      ),
    },
    {
      title: t('comp:AgentTable.Schedulable'),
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

  const mergedColumns = customizeColumns ? customizeColumns(columns) : columns;

  return (
    <BAITable<AgentInList>
      scroll={{ x: 'max-content' }}
      {...tableProps}
      rowKey={(record) => record.id}
      dataSource={agents}
      columns={mergedColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableAgentSorterValues)[number]) || null,
        );
      }}
    />
  );
};

export default BAIAgentTable;
