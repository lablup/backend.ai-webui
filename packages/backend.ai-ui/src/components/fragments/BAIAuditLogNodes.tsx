import {
  BAIAuditLogNodesFragment$data,
  BAIAuditLogNodesFragment$key,
} from '../../__generated__/BAIAuditLogNodesFragment.graphql';
import {
  filterOutEmpty,
  filterOutNullAndUndefined,
  formatCompactDuration,
} from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import enLocale from '../../locale/en.json';
import BAIId from '../BAIId';
import BAIText from '../BAIText';
import {
  BAIColumnsType,
  BAIColumnType,
  BAITable,
  BAITableProps,
} from '../Table';
import dayjs from 'dayjs';
import { graphql, useFragment } from 'react-relay';

export type AuditLogNodeInList = NonNullable<
  BAIAuditLogNodesFragment$data[number]
>;

/** The action names that have a label. */
export const AUDIT_LOG_ACTION_NAMES: ReadonlyArray<string> = Object.keys(
  enLocale['comp:BAIAuditLogNodes'],
).flatMap((key) =>
  key.startsWith('ActionName_') ? [key.slice('ActionName_'.length)] : [],
);

/** An audit log action's label, as the audit log table shows it; the raw name when no label exists. */
export const useAuditLogActionLabel = () => {
  const { t } = useBAIi18n();
  return (actionName?: string | null) =>
    actionName
      ? t(`comp:BAIAuditLogNodes.ActionName_${actionName}`, {
          defaultValue: actionName,
        })
      : '-';
};

export interface BAIAuditLogNodesProps extends Omit<
  BAITableProps<AuditLogNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  auditLogFrgmt: BAIAuditLogNodesFragment$key;
  /** Emails of the users who made the requests, keyed by the user's UUID (`triggeredBy`). A user without an entry shows the UUID only. */
  userEmails?: Readonly<Record<string, string | null | undefined>>;
  customizeColumns?: (
    baseColumns: BAIColumnsType<AuditLogNodeInList>,
  ) => BAIColumnsType<AuditLogNodeInList>;
}

/**
 * BAIAuditLogNodes - The common audit log table view. Presentational table over
 * an `AuditLog` plural fragment, scoped to a single resource. Renders the
 * standardized column / status UX shared across the Session, VFolder, and Model
 * Deployment detail surfaces; filter, pagination, and query orchestration live
 * in the consuming surface. The rows are in the server's fixed order (newest
 * first), so no column sorts.
 */
const BAIAuditLogNodes = ({
  auditLogFrgmt,
  userEmails,
  customizeColumns,
  ...tableProps
}: BAIAuditLogNodesProps) => {
  'use memo';
  const { t } = useBAIi18n();
  const actionLabel = useAuditLogActionLabel();

  const auditLogs = useFragment<BAIAuditLogNodesFragment$key>(
    graphql`
      fragment BAIAuditLogNodesFragment on AuditLog @relay(plural: true) {
        id
        createdAt
        actionName
        operation
        status
        description
        durationMs
        requestId
        actionId
        entityType
        entityId
        triggeredBy
        clientIp
      }
    `,
    auditLogFrgmt,
  );

  const baseColumns = filterOutEmpty<BAIColumnType<AuditLogNodeInList>>([
    {
      key: 'createdAt',
      title: t('comp:BAIAuditLogNodes.Time'),
      dataIndex: 'createdAt',
      render: (__, record) =>
        record.createdAt ? dayjs(record.createdAt).format('ll LTS') : '-',
    },
    {
      key: 'actionName',
      title: t('comp:BAIAuditLogNodes.Action'),
      dataIndex: 'actionName',
      onCell: () => ({ style: { maxWidth: 300 } }),
      render: (__, record) =>
        record.actionName ? (
          <BAIText ellipsis={{ tooltip: true }} style={{ width: '100%' }}>
            {actionLabel(record.actionName)}
          </BAIText>
        ) : (
          '-'
        ),
    },
    {
      key: 'operation',
      title: t('comp:BAIAuditLogNodes.Operation'),
      dataIndex: 'operation',
      render: (__, record) => record.operation || '-',
    },
    {
      key: 'status',
      title: t('comp:BAIAuditLogNodes.Result'),
      dataIndex: 'status',
      render: (__, record) => {
        const resultLabels: Record<string, string> = {
          SUCCESS: t('comp:BAIAuditLogNodes.ResultSuccess'),
          ERROR: t('comp:BAIAuditLogNodes.ResultFailed'),
          DENIED: t('comp:BAIAuditLogNodes.ResultDenied'),
        };
        return (
          <BAIText type={record.status === 'ERROR' ? 'danger' : undefined}>
            {resultLabels[record.status] ?? record.status}
          </BAIText>
        );
      },
    },
    {
      key: 'description',
      title: t('comp:BAIAuditLogNodes.Description'),
      dataIndex: 'description',
      onCell: () => ({ style: { maxWidth: 400 } }),
      render: (__, record) =>
        (record.status === 'ERROR' || record.status === 'DENIED') &&
        record.description ? (
          <BAIText ellipsis={{ tooltip: true }} style={{ width: '100%' }}>
            {record.description}
          </BAIText>
        ) : (
          '-'
        ),
    },
    {
      key: 'duration',
      title: t('comp:BAIAuditLogNodes.Duration'),
      dataIndex: 'durationMs',
      render: (__, record) => {
        return record.durationMs == null
          ? '-'
          : formatCompactDuration(record.durationMs);
      },
    },
    {
      key: 'triggeredBy',
      title: t('comp:BAIAuditLogNodes.TriggeredBy'),
      render: (__, record) => {
        if (!record.triggeredBy) return '-';
        const email = userEmails?.[record.triggeredBy];
        return email ? (
          <>
            {email} &nbsp; (<BAIId uuid={record.triggeredBy} />)
          </>
        ) : (
          <BAIId uuid={record.triggeredBy} />
        );
      },
    },
    {
      key: 'clientIp',
      title: t('comp:BAIAuditLogNodes.ClientIp'),
      dataIndex: 'clientIp',
      render: (__, record) => record.clientIp || '-',
    },
    {
      key: 'entityType',
      title: t('comp:BAIAuditLogNodes.EntityType'),
      dataIndex: 'entityType',
      defaultHidden: true,
      render: (__, record) => record.entityType || '-',
    },
    {
      key: 'entityId',
      title: t('comp:BAIAuditLogNodes.EntityId'),
      defaultHidden: true,
      render: (__, record) =>
        record.entityId ? <BAIId uuid={record.entityId} /> : '-',
    },
    {
      key: 'requestId',
      title: t('comp:BAIAuditLogNodes.RequestId'),
      defaultHidden: true,
      render: (__, record) =>
        record.requestId ? <BAIId uuid={record.requestId} /> : '-',
    },
    {
      key: 'actionId',
      title: t('comp:BAIAuditLogNodes.ActionId'),
      defaultHidden: true,
      render: (__, record) =>
        record.actionId ? <BAIId uuid={record.actionId} /> : '-',
    },
  ]);

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      resizable
      rowKey="id"
      size="small"
      dataSource={filterOutNullAndUndefined(auditLogs)}
      columns={allColumns}
      {...tableProps}
    />
  );
};

export default BAIAuditLogNodes;
