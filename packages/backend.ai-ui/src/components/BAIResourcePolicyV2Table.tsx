import type {
  BAIResourcePolicyV2TableFragment$data,
  BAIResourcePolicyV2TableFragment$key,
} from '../__generated__/BAIResourcePolicyV2TableFragment.graphql';
import { filterOutEmpty, filterOutNullAndUndefined } from '../helper';
import { useBAIi18n } from '../hooks/useBAIi18n';
import BAIFlex from './BAIFlex';
import BAIQuestionIconWithTooltip from './BAIQuestionIconWithTooltip';
import BAIResourceNumberWithIcon, {
  ResourceTypeIcon,
} from './BAIResourceNumberWithIcon';
import BAIText from './BAIText';
import BAITable, { type BAITableProps } from './Table/BAITable';
import type { BAIColumnsType, BAIColumnType } from './Table/tableTypes';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export type ResourcePolicyV2InList = NonNullable<
  BAIResourcePolicyV2TableFragment$data[number]
>;

type ResourceLimitEntry = ResourcePolicyV2InList['totalResourceSlots'][number];

// `ResourcePolicyOrderBy` sorts by these two fields only.
const availableResourcePolicySorterKeys = ['name', 'createdAt'] as const;

export const availableResourcePolicySorterValues = [
  ...availableResourcePolicySorterKeys,
  ...availableResourcePolicySorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableResourcePolicySorterKeys, key);
};

/** The CSV-exportable fields: the base column keys, in column order. */
export const availableResourcePolicyExportFields = [
  'name',
  'defaultForUnspecified',
  'totalResourceSlots',
  'maxConcurrentSessions',
  'maxContainersPerSession',
  'maxPendingSessionCount',
  'maxConcurrentSftpSessions',
  'maxPendingSessionResourceSlots',
  'maxTier',
  'allowSudo',
  'containerUidMin',
  'containerUidMax',
  'maxSessionCountPerModelSession',
  'maxCustomizedImageCount',
  'maxConcurrentLogins',
  'maxNetworkCount',
  'createdAt',
] as const satisfies ReadonlyArray<keyof ResourcePolicyV2InList>;

export interface BAIResourcePolicyV2TableProps extends Omit<
  BAITableProps<ResourcePolicyV2InList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  resourcePoliciesFrgmt: BAIResourcePolicyV2TableFragment$key;
  disableSorter?: boolean;
  customizeColumns?: (
    baseColumns: BAIColumnsType<ResourcePolicyV2InList>,
  ) => BAIColumnsType<ResourcePolicyV2InList>;
  onChangeOrder?: (
    order: (typeof availableResourcePolicySorterValues)[number] | null,
  ) => void;
}

const BAIResourcePolicyV2Table = ({
  resourcePoliciesFrgmt,
  disableSorter,
  customizeColumns,
  onChangeOrder,
  ...tableProps
}: BAIResourcePolicyV2TableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const resourcePolicies = useFragment<BAIResourcePolicyV2TableFragment$key>(
    graphql`
      fragment BAIResourcePolicyV2TableFragment on ResourcePolicy
      @relay(plural: true) {
        id
        entityId
        name
        createdAt
        defaultForUnspecified
        totalResourceSlots {
          slotName
          quantity
        }
        maxPendingSessionResourceSlots {
          slotName
          quantity
        }
        maxConcurrentSessions
        maxConcurrentSftpSessions
        maxContainersPerSession
        maxPendingSessionCount
        maxTier
        allowSudo
        containerUidMin
        containerUidMax
        maxSessionCountPerModelSession
        maxCustomizedImageCount
        maxConcurrentLogins
        maxNetworkCount
      }
    `,
    resourcePoliciesFrgmt,
  );

  // A `null` limit is no limit.
  const renderLimit = (value: number | null | undefined) =>
    _.isNil(value) ? '∞' : value;

  const renderResourceSlots = (
    entries: ReadonlyArray<ResourceLimitEntry> | null | undefined,
  ) =>
    _.isEmpty(entries) ? (
      '-'
    ) : (
      <BAIFlex gap="xxs" wrap="wrap">
        {_.map(entries, (entry) =>
          _.isNil(entry.quantity) ? (
            <BAIFlex key={entry.slotName} gap="xxs" align="center">
              <ResourceTypeIcon type={entry.slotName} />
              <BAIText>∞</BAIText>
            </BAIFlex>
          ) : (
            <BAIResourceNumberWithIcon
              key={entry.slotName}
              type={entry.slotName}
              value={_.toString(entry.quantity)}
            />
          ),
        )}
      </BAIFlex>
    );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<ResourcePolicyV2InList>>([
      {
        title: t('comp:BAIResourcePolicyV2Table.Name'),
        dataIndex: 'name',
        key: 'name',
        fixed: 'left',
        sorter: isEnableSorter('name'),
      },
      {
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:BAIResourcePolicyV2Table.DefaultForUnspecified')}
            <BAIQuestionIconWithTooltip
              title={
                <>
                  {t(
                    'comp:BAIResourcePolicyV2Table.DefaultForUnspecifiedTooltipDesc1',
                  )}
                  <br />
                  <br />
                  {t(
                    'comp:BAIResourcePolicyV2Table.DefaultForUnspecifiedTooltipDesc2',
                  )}
                </>
              }
            />
          </BAIFlex>
        ),
        dataIndex: 'defaultForUnspecified',
        key: 'defaultForUnspecified',
        render: (text) => text ?? '-',
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.TotalResourceSlots'),
        dataIndex: 'totalResourceSlots',
        key: 'totalResourceSlots',
        render: (__, row) => renderResourceSlots(row.totalResourceSlots),
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.Concurrency'),
        dataIndex: 'maxConcurrentSessions',
        key: 'maxConcurrentSessions',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.ClusterSize'),
        dataIndex: 'maxContainersPerSession',
        key: 'maxContainersPerSession',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxPendingSessionCount'),
        dataIndex: 'maxPendingSessionCount',
        key: 'maxPendingSessionCount',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxConcurrentSFTPSessions'),
        dataIndex: 'maxConcurrentSftpSessions',
        key: 'maxConcurrentSftpSessions',
        render: renderLimit,
      },
      {
        title: t(
          'comp:BAIResourcePolicyV2Table.MaxPendingSessionResourceSlots',
        ),
        dataIndex: 'maxPendingSessionResourceSlots',
        key: 'maxPendingSessionResourceSlots',
        render: (__, row) =>
          renderResourceSlots(row.maxPendingSessionResourceSlots),
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxTier'),
        dataIndex: 'maxTier',
        key: 'maxTier',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.AllowSudo'),
        dataIndex: 'allowSudo',
        key: 'allowSudo',
        render: (value) => (_.isNil(value) ? '-' : value ? 'true' : 'false'),
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.ContainerUidMin'),
        dataIndex: 'containerUidMin',
        key: 'containerUidMin',
        render: (value) => value ?? '-',
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.ContainerUidMax'),
        dataIndex: 'containerUidMax',
        key: 'containerUidMax',
        render: (value) => value ?? '-',
      },
      {
        title: t(
          'comp:BAIResourcePolicyV2Table.MaxSessionCountPerModelSession',
        ),
        dataIndex: 'maxSessionCountPerModelSession',
        key: 'maxSessionCountPerModelSession',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxCustomizedImageCount'),
        dataIndex: 'maxCustomizedImageCount',
        key: 'maxCustomizedImageCount',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxConcurrentLogins'),
        dataIndex: 'maxConcurrentLogins',
        key: 'maxConcurrentLogins',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.MaxNetworkCount'),
        dataIndex: 'maxNetworkCount',
        key: 'maxNetworkCount',
        render: renderLimit,
      },
      {
        title: t('comp:BAIResourcePolicyV2Table.CreatedAt'),
        dataIndex: 'createdAt',
        key: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        render: (text) => (text ? dayjs(text).format('lll') : '-'),
      },
    ]),
    (column) => {
      return disableSorter ? _.omit(column, 'sorter') : column;
    },
  );

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      resizable
      rowKey="id"
      dataSource={filterOutNullAndUndefined(resourcePolicies)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableResourcePolicySorterValues)[number]) ||
            null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAIResourcePolicyV2Table;
