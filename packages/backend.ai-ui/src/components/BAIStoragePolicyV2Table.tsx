import type {
  BAIStoragePolicyV2TableFragment$data,
  BAIStoragePolicyV2TableFragment$key,
} from '../__generated__/BAIStoragePolicyV2TableFragment.graphql';
import {
  convertToDecimalUnit,
  filterOutEmpty,
  filterOutNullAndUndefined,
} from '../helper';
import { useBAIi18n } from '../hooks/useBAIi18n';
import BAITable, { type BAITableProps } from './Table/BAITable';
import type { BAIColumnsType, BAIColumnType } from './Table/tableTypes';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export type StoragePolicyV2InList = NonNullable<
  BAIStoragePolicyV2TableFragment$data[number]
>;

// `StoragePolicyOrderBy` sorts by these two fields only.
const availableStoragePolicySorterKeys = ['name', 'createdAt'] as const;

export const availableStoragePolicySorterValues = [
  ...availableStoragePolicySorterKeys,
  ...availableStoragePolicySorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableStoragePolicySorterKeys, key);
};

/** The CSV-exportable fields: the base column keys, in column order. */
export const availableStoragePolicyExportFields = [
  'name',
  'maxVfolderCount',
  'maxQuotaScopeSize',
  'permissions',
  'createdAt',
] as const satisfies ReadonlyArray<keyof StoragePolicyV2InList>;

export interface BAIStoragePolicyV2TableProps extends Omit<
  BAITableProps<StoragePolicyV2InList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  storagePoliciesFrgmt: BAIStoragePolicyV2TableFragment$key;
  disableSorter?: boolean;
  customizeColumns?: (
    baseColumns: BAIColumnsType<StoragePolicyV2InList>,
  ) => BAIColumnsType<StoragePolicyV2InList>;
  onChangeOrder?: (
    order: (typeof availableStoragePolicySorterValues)[number] | null,
  ) => void;
}

const BAIStoragePolicyV2Table = ({
  storagePoliciesFrgmt,
  disableSorter,
  customizeColumns,
  onChangeOrder,
  ...tableProps
}: BAIStoragePolicyV2TableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const storagePolicies = useFragment<BAIStoragePolicyV2TableFragment$key>(
    graphql`
      fragment BAIStoragePolicyV2TableFragment on StoragePolicy
      @relay(plural: true) {
        id
        entityId
        name
        createdAt
        maxVfolderCount
        maxQuotaScopeSize
        permissions
      }
    `,
    storagePoliciesFrgmt,
  );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<StoragePolicyV2InList>>([
      {
        title: t('comp:BAIStoragePolicyV2Table.Name'),
        dataIndex: 'name',
        key: 'name',
        fixed: 'left',
        sorter: isEnableSorter('name'),
      },
      {
        title: t('comp:BAIStoragePolicyV2Table.MaxVFolderCount'),
        dataIndex: 'maxVfolderCount',
        key: 'maxVfolderCount',
        // A `null` limit is no limit.
        render: (text) => (_.isNil(text) ? '∞' : text),
      },
      {
        title: t('comp:BAIStoragePolicyV2Table.MaxQuotaScopeSize'),
        dataIndex: 'maxQuotaScopeSize',
        key: 'maxQuotaScopeSize',
        render: (text) =>
          _.isNil(text)
            ? '∞'
            : (convertToDecimalUnit(_.toString(text), 'auto')?.displayValue ??
              '-'),
      },
      {
        title: t('comp:BAIStoragePolicyV2Table.Permissions'),
        dataIndex: 'permissions',
        key: 'permissions',
        render: (__, row) =>
          _.isEmpty(row.permissions)
            ? '-'
            : _.map(row.permissions, (permission) =>
                _.startCase(_.toLower(permission)),
              ).join(', '),
      },
      {
        title: t('comp:BAIStoragePolicyV2Table.CreatedAt'),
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
      dataSource={filterOutNullAndUndefined(storagePolicies)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableStoragePolicySorterValues)[number]) ||
            null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAIStoragePolicyV2Table;
