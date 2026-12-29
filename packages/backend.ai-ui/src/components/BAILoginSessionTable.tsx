import type {
  BAILoginSessionTableFragment$data,
  BAILoginSessionTableFragment$key,
} from '../__generated__/BAILoginSessionTableFragment.graphql';
import { filterOutEmpty, filterOutNullAndUndefined } from '../helper';
import { useBAIi18n } from '../hooks/useBAIi18n';
import BAITable, { type BAITableProps } from './Table/BAITable';
import type { BAIColumnsType, BAIColumnType } from './Table/tableTypes';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export type LoginSessionNodeInList = NonNullable<
  BAILoginSessionTableFragment$data[number]
>;

const availableLoginSessionSorterKeys = ['createdAt'] as const;

export const availableLoginSessionSorterValues = [
  ...availableLoginSessionSorterKeys,
  ...availableLoginSessionSorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableLoginSessionSorterKeys, key);
};

export interface BAILoginSessionTableProps extends Omit<
  BAITableProps<LoginSessionNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  loginSessionsFrgmt: BAILoginSessionTableFragment$key;
  disableSorter?: boolean;
  customizeColumns?: (
    baseColumns: BAIColumnsType<LoginSessionNodeInList>,
  ) => BAIColumnsType<LoginSessionNodeInList>;
  onChangeOrder?: (
    order: (typeof availableLoginSessionSorterValues)[number] | null,
  ) => void;
}

/**
 * BAILoginSessionTable - Presentational table over a `LoginSessionV2` plural
 * fragment. Renders the user, access key, created-at and last-accessed-at
 * columns; filter, pagination, and query orchestration (plus row-level actions
 * such as revoke) live in the consuming surface via the `customizeColumns`
 * prop. Mirrors the `*Nodes` idiom (`BAIAuditLogNodes`, `SessionNodes`).
 */
const BAILoginSessionTable = ({
  loginSessionsFrgmt,
  disableSorter,
  customizeColumns,
  onChangeOrder,
  ...tableProps
}: BAILoginSessionTableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const loginSessions = useFragment<BAILoginSessionTableFragment$key>(
    graphql`
      fragment BAILoginSessionTableFragment on LoginSession
      @relay(plural: true) {
        id
        fieldId
        createdAt
        lastAccessedAt
        user {
          id
          email
        }
        loginClientType {
          name
        }
      }
    `,
    loginSessionsFrgmt,
  );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<LoginSessionNodeInList>>([
      {
        key: 'user',
        title: t('comp:BAILoginSessionTable.User'),
        fixed: 'left',
        render: (__, record) => record.user?.email || '-',
      },
      {
        key: 'loginClientType',
        title: t('comp:BAILoginSessionTable.LoginClientType'),
        render: (__, record) => record.loginClientType?.name || '-',
      },
      {
        key: 'createdAt',
        title: t('comp:BAILoginSessionTable.CreatedAt'),
        dataIndex: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        render: (__, record) =>
          record.createdAt ? dayjs(record.createdAt).format('lll') : '-',
      },
      {
        key: 'lastAccessedAt',
        title: t('comp:BAILoginSessionTable.LastAccessedAt'),
        dataIndex: 'lastAccessedAt',
        render: (__, record) =>
          record.lastAccessedAt
            ? dayjs(record.lastAccessedAt).format('lll')
            : '-',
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
      size="small"
      dataSource={filterOutNullAndUndefined(loginSessions)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableLoginSessionSorterValues)[number]) || null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAILoginSessionTable;
