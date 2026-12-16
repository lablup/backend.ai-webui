import {
  BAIColumnsType,
  BAIColumnType,
  BAITable,
  BAITableProps,
  convertToDecimalUnit,
  filterOutEmpty,
  filterOutNullAndUndefined,
} from '..';
import type {
  BAIUserResourcePolicyV2TableFragment$data,
  BAIUserResourcePolicyV2TableFragment$key,
} from '../__generated__/BAIUserResourcePolicyV2TableFragment.graphql';
import { useBAIi18n } from '../hooks/useBAIi18n';
import dayjs from 'dayjs';
import { includes, isNil, map, omit, toNumber } from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export type UserResourcePolicyV2InList = NonNullable<
  BAIUserResourcePolicyV2TableFragment$data[number]
>;

const availableUserResourcePolicySorterKeys = [
  'name',
  'maxVfolderCount',
  'maxConcurrentLogins',
  'maxSessionCountPerModelSession',
  'maxQuotaScopeSize',
  'maxCustomizedImageCount',
  'createdAt',
] as const;

export const availableUserResourcePolicySorterValues = [
  ...availableUserResourcePolicySorterKeys,
  ...availableUserResourcePolicySorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return includes(availableUserResourcePolicySorterKeys, key);
};

/** The CSV-exportable fields — the base column keys, in column order. */
export const availableUserResourcePolicyExportFields = [
  'name',
  'maxVfolderCount',
  'maxConcurrentLogins',
  'maxSessionCountPerModelSession',
  'maxQuotaScopeSize',
  'maxCustomizedImageCount',
  'createdAt',
] as const satisfies ReadonlyArray<keyof UserResourcePolicyV2InList>;

export interface BAIUserResourcePolicyV2TableProps extends Omit<
  BAITableProps<UserResourcePolicyV2InList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  userResourcePoliciesFrgmt: BAIUserResourcePolicyV2TableFragment$key;
  disableSorter?: boolean;
  customizeColumns?: (
    baseColumns: BAIColumnsType<UserResourcePolicyV2InList>,
  ) => BAIColumnsType<UserResourcePolicyV2InList>;
  onChangeOrder?: (
    order: (typeof availableUserResourcePolicySorterValues)[number] | null,
  ) => void;
}

const BAIUserResourcePolicyV2Table = ({
  userResourcePoliciesFrgmt,
  disableSorter,
  customizeColumns,
  onChangeOrder,
  ...tableProps
}: BAIUserResourcePolicyV2TableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const userResourcePolicies =
    useFragment<BAIUserResourcePolicyV2TableFragment$key>(
      graphql`
        fragment BAIUserResourcePolicyV2TableFragment on UserResourcePolicyV2
        @relay(plural: true) {
          id
          entityId
          name
          createdAt
          maxVfolderCount
          maxConcurrentLogins
          maxSessionCountPerModelSession
          maxQuotaScopeSize {
            expr
          }
          maxCustomizedImageCount
        }
      `,
      userResourcePoliciesFrgmt,
    );

  const baseColumns = map(
    filterOutEmpty<BAIColumnType<UserResourcePolicyV2InList>>([
      {
        title: t('comp:BAIUserResourcePolicyV2Table.Name'),
        dataIndex: 'name',
        key: 'name',
        fixed: 'left',
        sorter: isEnableSorter('name'),
      },
      {
        title: t('comp:BAIUserResourcePolicyV2Table.MaxVFolderCount'),
        dataIndex: 'maxVfolderCount',
        key: 'maxVfolderCount',
        sorter: isEnableSorter('maxVfolderCount'),
        render: (text) => (toNumber(text) === 0 ? '∞' : text),
      },
      {
        title: t('comp:BAIUserResourcePolicyV2Table.MaxConcurrentLogins'),
        dataIndex: 'maxConcurrentLogins',
        key: 'maxConcurrentLogins',
        sorter: isEnableSorter('maxConcurrentLogins'),
        render: (text) => (isNil(text) ? '∞' : text),
      },
      {
        title: t(
          'comp:BAIUserResourcePolicyV2Table.MaxSessionCountPerModelSession',
        ),
        dataIndex: 'maxSessionCountPerModelSession',
        key: 'maxSessionCountPerModelSession',
        sorter: isEnableSorter('maxSessionCountPerModelSession'),
      },
      {
        title: t('comp:BAIUserResourcePolicyV2Table.MaxQuotaScopeSize'),
        dataIndex: 'maxQuotaScopeSize',
        key: 'maxQuotaScopeSize',
        sorter: isEnableSorter('maxQuotaScopeSize'),
        render: (__, row) =>
          row.maxQuotaScopeSize.expr === '-1'
            ? '∞'
            : (convertToDecimalUnit(row.maxQuotaScopeSize.expr, 'auto')
                ?.displayValue ?? '-'),
      },
      {
        title: t('comp:BAIUserResourcePolicyV2Table.MaxCustomizedImageCount'),
        dataIndex: 'maxCustomizedImageCount',
        key: 'maxCustomizedImageCount',
        sorter: isEnableSorter('maxCustomizedImageCount'),
      },
      {
        title: t('comp:BAIUserResourcePolicyV2Table.CreatedAt'),
        dataIndex: 'createdAt',
        key: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        render: (text) => (text ? dayjs(text).format('lll') : '-'),
      },
    ]),
    (column) => {
      return disableSorter ? omit(column, 'sorter') : column;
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
      dataSource={filterOutNullAndUndefined(userResourcePolicies)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableUserResourcePolicySorterValues)[number]) ||
            null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAIUserResourcePolicyV2Table;
