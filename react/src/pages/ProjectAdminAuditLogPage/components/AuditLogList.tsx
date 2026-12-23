/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminAuditLogFilter,
  AuditLogListAdminQuery,
} from '../../../__generated__/AuditLogListAdminQuery.graphql';
import type { AuditLogListProjectQuery } from '../../../__generated__/AuditLogListProjectQuery.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import PanelRangeSelect from '../../../components/DashboardPanels/PanelRangeSelect';
import { auditEntityTypeLabels } from '../../../components/DashboardPanels/chartSources';
import { AUDIT_ENTITY_TYPES } from '../../../components/DashboardPanels/superadminCards/superadminCardData';
import {
  DEFAULT_TIME_RANGE,
  rangeToDateTimeFilter,
  withinWindow,
} from '../../../components/DashboardPanels/timeRange';
import { useScopedAuditLogUserEmails } from '../../../components/ScopedAuditLog';
import { buildPath } from '../../../helper/pathBuilder';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import AuditLogDetailDrawer from './AuditLogDetailDrawer';
import {
  auditLogTargetKind,
  useAuditLogTargetNames,
} from './useAuditLogTargetNames';
import {
  AUDIT_LOG_ACTION_NAMES,
  BAIAdminUserV2Select,
  BAIAuditLogNodes,
  BAIFlex,
  BAIId,
  BAILink,
  BAIScopedUserSelect,
  BAISelect,
  useAuditLogActionLabel,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  createParser,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { useDeferredValue, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

const RESULT_LABEL_KEYS = {
  SUCCESS: 'auditLog.ResultSuccess',
  ERROR: 'auditLog.ResultFailed',
  DENIED: 'auditLog.ResultDenied',
} as const;

const RESULTS = Object.keys(RESULT_LABEL_KEYS) as Array<
  keyof typeof RESULT_LABEL_KEYS
>;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The server rejects a filter on a malformed UUID, so such a value is ignored.
const parseAsUUID = createParser({
  parse: (value) => (UUID_PATTERN.test(value) ? value : null),
  serialize: String,
});

const ENTITY_TYPES = [...AUDIT_ENTITY_TYPES, 'model_deployment'];

/** Longest custom period the picker takes, in days. */
const MAX_PERIOD_DAYS = 366;

const FILTER_WIDTH = 240;

// Whole minutes: a first render that suspends runs the initial state again, and
// a new instant each time would ask for a new query forever.
const endOfCurrentMinute = () =>
  dayjs().startOf('minute').add(1, 'minute').valueOf();

interface AuditLogListProps {
  /** The project whose records are read, with its name; null reads every record (superadmin). */
  project: { id: string; name: string } | null;
}

/**
 * The audit log screen of a project and of the whole system: the search
 * conditions and the page in the URL, and the detail of a row in a drawer.
 */
const AuditLogList = ({ project }: AuditLogListProps) => {
  'use memo';
  const { t } = useTranslation();
  const location = useLocation();
  const actionLabel = useAuditLogActionLabel();

  const [conditions, setConditions] = useQueryStates(
    {
      range: parseAsString.withDefault(DEFAULT_TIME_RANGE),
      actor: parseAsUUID,
      action: parseAsString,
      type: parseAsString,
      result: parseAsStringLiteral(RESULTS),
    },
    { history: 'replace' },
  );
  const [{ auditLog: detailId }, setDetail] = useQueryStates(
    { auditLog: parseAsString },
    { history: 'replace' },
  );
  const {
    variables: pageVariables,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
    queryOptions,
  } = useBAIOffsetPageStateOnSearchParam<AdminAuditLogFilter>({
    pageSize: 10,
    orderFields: [],
  });
  // A relative period ends at the last refresh, so paging does not move it.
  const [now, setNow] = useState(endOfCurrentMinute);

  const changeConditions = (next: Partial<typeof conditions>) => {
    setConditions(next);
    setDetail({ auditLog: null });
    setTablePaginationOption({ current: 1 });
    setNow(endOfCurrentMinute());
  };

  const variables = {
    limit: pageVariables.limit,
    offset: pageVariables.offset,
    // The project and the cluster filter inputs have the same fields.
    filter: {
      ...withinWindow(
        'createdAt',
        rangeToDateTimeFilter(conditions.range, now),
      ),
      ...(conditions.actor
        ? { triggeredBy: { equals: conditions.actor } }
        : {}),
      ...(conditions.action
        ? { actionName: { equals: conditions.action } }
        : {}),
      ...(conditions.type ? { entityType: { equals: conditions.type } } : {}),
      ...(conditions.result ? { status: { equals: conditions.result } } : {}),
    } satisfies AdminAuditLogFilter,
  };
  const queryVariables = project
    ? {
        ...variables,
        target: { entity: { type: 'project', id: project.id } },
      }
    : variables;
  const deferredVariables = useDeferredValue(queryVariables);

  const data = useLazyLoadQuery<
    AuditLogListAdminQuery | AuditLogListProjectQuery
  >(
    project
      ? graphql`
          query AuditLogListProjectQuery(
            $target: AuditLogTargetInput!
            $filter: ScopedAuditLogFilter
            $limit: Int
            $offset: Int
          ) {
            logs: scopedAuditLogs(
              target: $target
              filter: $filter
              limit: $limit
              offset: $offset
            ) {
              totalCount
              items {
                id
                createdAt
                actionName
                status
                description
                requestId
                entityType
                entityId
                triggeredBy
                ...BAIAuditLogNodesFragment
              }
            }
          }
        `
      : graphql`
          query AuditLogListAdminQuery(
            $filter: AdminAuditLogFilter
            $limit: Int
            $offset: Int
          ) {
            logs: adminAuditLogs(
              filter: $filter
              limit: $limit
              offset: $offset
            ) {
              totalCount
              items {
                id
                createdAt
                actionName
                status
                description
                requestId
                entityType
                entityId
                triggeredBy
                ...BAIAuditLogNodesFragment
              }
            }
          }
        `,
    deferredVariables,
    queryOptions,
  );
  const items = data.logs.items;
  const isLoading =
    !_.isEqual(deferredVariables, queryVariables) ||
    queryOptions.fetchKey !== fetchKey;

  const userEmails = useScopedAuditLogUserEmails(
    _.uniq(_.compact(items.map((item) => item.triggeredBy))),
    { projectId: project?.id },
  );
  const targetNames = useAuditLogTargetNames(items, project?.id ?? null);

  const searchWith = (key: string, value: string) => {
    const search = new URLSearchParams(location.search);
    search.set(key, value);
    return { pathname: location.pathname, search: search.toString() };
  };

  const renderActor = (triggeredBy?: string | null): ReactNode => {
    if (!triggeredBy) return t('auditLog.System');
    return userEmails[triggeredBy] || <BAIId uuid={triggeredBy} />;
  };

  const typeLabels = auditEntityTypeLabels(
    t,
    _.uniq([
      ...ENTITY_TYPES,
      ..._.compact(items.map((item) => item.entityType)),
    ]),
  );

  const renderTarget = ({
    entityType,
    entityId,
  }: {
    entityType?: string | null;
    entityId?: string | null;
  }): ReactNode => {
    if (!entityId) return entityType ? typeLabels[entityType] : '-';
    const kind = auditLogTargetKind(entityType);
    const name = targetNames[entityId];
    if (kind && name) {
      const to =
        kind === 'session'
          ? searchWith('sessionDetail', entityId)
          : kind === 'vfolder'
            ? searchWith('folder', entityId)
            : `${buildPath(
                project ? 'projectAdmin' : 'admin',
                'deployments',
                project?.name,
              )}/${entityId}`;
      return <BAILink to={to}>{name}</BAILink>;
    }
    return (
      <BAIFlex gap="xs" align="center">
        {entityType ? typeLabels[entityType] : null}
        <BAIId uuid={entityId} />
      </BAIFlex>
    );
  };

  const actionNames = _.uniq(
    _.compact([
      ...AUDIT_LOG_ACTION_NAMES,
      ...items.map((item) => item.actionName),
      conditions.action,
    ]),
  );
  const labelCounts = _.countBy(actionNames, (name) => actionLabel(name));
  const actionOptions = _.sortBy(
    actionNames.map((value) => {
      const label = actionLabel(value);
      return {
        value,
        label: labelCounts[label] > 1 ? `${label} (${value})` : label,
      };
    }),
    'label',
  );

  const actorProps = {
    valuePropName: 'id' as const,
    label: t('auditLog.TriggeredBy'),
    isLabelHidden: true,
    value: conditions.actor,
    allowClear: true,
    placeholder: t('auditLog.ActorSearchPlaceholder'),
    onChange: (value: string | Array<string> | undefined) =>
      changeConditions({ actor: _.castArray(value ?? [])[0] ?? null }),
  };

  const detailItem = items.find((item) => item.id === detailId);
  const resultLabel = (status: string) =>
    status in RESULT_LABEL_KEYS
      ? t(RESULT_LABEL_KEYS[status as keyof typeof RESULT_LABEL_KEYS])
      : status;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex gap="sm" wrap="wrap" align="center">
        <PanelRangeSelect
          aria-label={t('auditLog.Period')}
          maxDays={MAX_PERIOD_DAYS}
          value={conditions.range}
          onChange={(range) => changeConditions({ range })}
        />
        <BAIFlex
          direction="column"
          align="stretch"
          style={{ width: FILTER_WIDTH }}
        >
          {project ? (
            <BAIScopedUserSelect
              {...actorProps}
              scope={{ projectIds: [project.id] }}
            />
          ) : (
            <BAIAdminUserV2Select {...actorProps} />
          )}
        </BAIFlex>
        <BAISelect
          allowClear
          showSearch
          aria-label={t('auditLog.Action')}
          placeholder={t('auditLog.Action')}
          style={{ width: FILTER_WIDTH }}
          options={actionOptions}
          value={conditions.action}
          onChange={(action: string | null) =>
            changeConditions({ action: action ?? null })
          }
        />
        <BAISelect
          allowClear
          aria-label={t('auditLog.TargetType')}
          placeholder={t('auditLog.TargetType')}
          style={{ width: FILTER_WIDTH }}
          options={ENTITY_TYPES.map((value) => ({
            value,
            label: typeLabels[value],
          }))}
          value={conditions.type}
          onChange={(type: string | null) =>
            changeConditions({ type: type ?? null })
          }
        />
        <BAISelect
          allowClear
          aria-label={t('auditLog.Result')}
          placeholder={t('auditLog.Result')}
          style={{ width: FILTER_WIDTH }}
          options={_.map(RESULT_LABEL_KEYS, (labelKey, value) => ({
            value,
            label: t(labelKey),
          }))}
          value={conditions.result}
          onChange={(result: string | null) =>
            changeConditions({
              result: _.find(RESULTS, (value) => value === result) ?? null,
            })
          }
        />
        <AutoUpdateFetchKeyButton
          settingId="audit-log"
          loading={isLoading}
          value={fetchKey}
          onChange={(key) => {
            setNow(endOfCurrentMinute());
            updateFetchKey(key);
          }}
        />
      </BAIFlex>
      <BAIAuditLogNodes
        auditLogFrgmt={items}
        loading={isLoading}
        onRow={(record) => ({
          style: { cursor: 'pointer' },
          onClick: (event) => {
            // A link or a button in the row does its own thing.
            if ((event.target as HTMLElement).closest('a, button')) return;
            setDetail({ auditLog: record.id });
          },
        })}
        customizeColumns={(base) => {
          const column = (key: string) =>
            base.find((item) => item.key === key)!;
          return [
            {
              ...column('createdAt'),
              render: (_value, record) => (
                <BAILink to={searchWith('auditLog', record.id)}>
                  {dayjs(record.createdAt).format('ll LTS')}
                </BAILink>
              ),
            },
            {
              ...column('triggeredBy'),
              render: (_value, record) => renderActor(record.triggeredBy),
            },
            column('actionName'),
            {
              key: 'target',
              title: t('auditLog.Target'),
              render: (_value, record) => renderTarget(record),
            },
            column('status'),
          ];
        }}
        pagination={{
          current: tablePaginationOption.current,
          pageSize: tablePaginationOption.pageSize,
          total: data.logs.totalCount,
          onChange: (current, pageSize) => {
            setDetail({ auditLog: null });
            setTablePaginationOption({ current, pageSize });
          },
        }}
      />
      <AuditLogDetailDrawer
        detail={
          detailItem
            ? {
                createdAt: detailItem.createdAt,
                actor: renderActor(detailItem.triggeredBy),
                action: actionLabel(detailItem.actionName),
                target: renderTarget(detailItem),
                result: resultLabel(detailItem.status),
                requestId: detailItem.requestId,
                description: detailItem.description,
              }
            : null
        }
        onClose={() => setDetail({ auditLog: null })}
      />
    </BAIFlex>
  );
};

export default AuditLogList;
