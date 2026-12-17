import {
  BAISchedulingHistoryNodesFragment$data,
  BAISchedulingHistoryNodesFragment$key,
} from '../../__generated__/BAISchedulingHistoryNodesFragment.graphql';
import {
  filterOutEmpty,
  filterOutNullAndUndefined,
  newLineToBrElement,
} from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIFlex from '../BAIFlex';
import BAIId from '../BAIId';
import BAISchedulingResultBadge, {
  SchedulingResult,
} from '../BAISchedulingResultBadge';
import BAIText from '../BAIText';
import {
  BAITableProps,
  BAIColumnsType,
  BAIColumnType,
  BAITable,
} from '../Table';
import dayjs from 'dayjs';
import { graphql, useFragment } from 'react-relay';

export type SchedulingHistoryNodeInList = NonNullable<
  BAISchedulingHistoryNodesFragment$data[number]
>;

export interface BAISchedulingHistoryNodesProps extends Omit<
  BAITableProps<SchedulingHistoryNodeInList>,
  'dataSource' | 'onChangeOrder' | 'columns'
> {
  /** `TransitionHistory` rows of one target, newest first as the server sorts them. */
  schedulingHistoryFrgmt: BAISchedulingHistoryNodesFragment$key;
  customizeColumns?: (
    baseColumns: BAIColumnsType<SchedulingHistoryNodeInList>,
  ) => BAIColumnsType<SchedulingHistoryNodeInList>;
}

const BAISchedulingHistoryNodes = ({
  schedulingHistoryFrgmt,
  customizeColumns,
  ...tableProps
}: BAISchedulingHistoryNodesProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const histories = useFragment<BAISchedulingHistoryNodesFragment$key>(
    graphql`
      fragment BAISchedulingHistoryNodesFragment on TransitionHistory
      @relay(plural: true) {
        id
        category
        phase
        fromState
        toState
        result
        errorCode
        message
        attempts
        createdAt
        updatedAt
        actor {
          type
          ... on TransitionHistoryUserActor {
            userId
          }
        }
      }
    `,
    schedulingHistoryFrgmt,
  );

  const baseColumns = filterOutEmpty<
    BAIColumnType<SchedulingHistoryNodeInList>
  >([
    {
      dataIndex: 'updatedAt',
      title: t('comp:BAISchedulingHistoryNodes.UpdatedAt'),
      key: 'updatedAt',
      render: (value) => <span>{dayjs(value).format('ll LTS')}</span>,
    },
    {
      dataIndex: 'createdAt',
      title: t('comp:BAISchedulingHistoryNodes.CreatedAt'),
      key: 'createdAt',
      render: (value) => <span>{dayjs(value).format('ll LTS')}</span>,
    },
    {
      dataIndex: 'category',
      title: t('comp:BAISchedulingHistoryNodes.Category'),
      key: 'category',
    },
    {
      dataIndex: 'phase',
      title: t('comp:BAISchedulingHistoryNodes.Phase'),
      key: 'phase',
      render: (value) => value || '-',
    },
    {
      dataIndex: 'result',
      title: t('comp:BAISchedulingHistoryNodes.Result'),
      key: 'result',
      render: (_value, record) => {
        const result =
          record.result && record.result !== '%future added value'
            ? (record.result as SchedulingResult)
            : null;
        return <BAISchedulingResultBadge result={result} />;
      },
    },
    {
      key: 'fromState',
      title: t('comp:BAISchedulingHistoryNodes.From'),
      dataIndex: 'fromState',
      render: (value) => value || '-',
    },
    {
      key: 'toState',
      title: t('comp:BAISchedulingHistoryNodes.To'),
      dataIndex: 'toState',
    },
    {
      dataIndex: 'attempts',
      title: t('comp:BAISchedulingHistoryNodes.Attempts'),
      key: 'attempts',
    },
    {
      key: 'errorCode',
      title: t('comp:BAISchedulingHistoryNodes.ErrorCode'),
      dataIndex: 'errorCode',
      render: (__, record) =>
        record.errorCode ? (
          <BAIText monospace>{record.errorCode}</BAIText>
        ) : (
          '-'
        ),
    },
    {
      key: 'message',
      title: t('comp:BAISchedulingHistoryNodes.Message'),
      dataIndex: 'message',
      onCell: () => ({ style: { maxWidth: 500 } }),
      render: (__, record) =>
        record.message ? (
          <BAIText title={record.message} style={{ width: '100%' }}>
            {newLineToBrElement(record.message)}
          </BAIText>
        ) : (
          '-'
        ),
    },
    {
      key: 'actor',
      title: t('comp:BAISchedulingHistoryNodes.Actor'),
      render: (__, record) =>
        record.actor ? (
          <BAIFlex gap="xxs" align="center">
            <span>{record.actor.type}</span>
            {record.actor.userId && (
              <BAIId uuid={record.actor.userId} copyable type="secondary" />
            )}
          </BAIFlex>
        ) : (
          '-'
        ),
    },
  ]);

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      rowKey={'id'}
      dataSource={filterOutNullAndUndefined(histories)}
      columns={allColumns}
      {...tableProps}
    />
  );
};

export default BAISchedulingHistoryNodes;
