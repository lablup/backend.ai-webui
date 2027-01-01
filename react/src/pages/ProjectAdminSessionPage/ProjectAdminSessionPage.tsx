/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ProjectAdminSessionPageQuery,
  ProjectAdminSessionPageQuery$data,
  ScopedSessionFilter,
  SessionOrderBy,
  SessionState,
} from '../../__generated__/ProjectAdminSessionPageQuery.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import BAITabs from '../../components/BAITabs';
import TerminateSessionModal from '../../components/ComputeSessionNodeItems/TerminateSessionModal';
import SessionDetailAndContainerLogOpenerLegacy from '../../components/SessionDetailAndContainerLogOpenerLegacy';
import { handleRowSelectionChange } from '../../helper';
import { getRowOpenProps } from '../../helper/rowOpenProps';
import {
  SESSION_V2_STATUS_BUCKETS,
  sessionStatusCategoryValues,
} from '../../helper/sessionStatusBuckets';
import { useWebUINavigate } from '../../hooks';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useProjectPath } from '../../hooks/useRouteScope';
import { useSessionStatusPolling } from '../../hooks/useSessionStatusPolling';
import { toProjectContext } from '../../types/projectContext';
import { IconButton } from '@lablup/ui-common/IconButton';
import {
  BAISelect,
  BAISkeleton,
  BAICard,
  BAIEntityLabelBulkEditButton,
  BAIEntityLabelSettingModal,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISelectionLabel,
  BAISessionNodesV2,
  BAIScopedUserSelect,
  BAITabCountBadge,
  availableSessionV2SorterValues,
  filterOutEmpty,
  filterOutNullAndUndefined,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  type SessionV2InList,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import { PowerOffIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

// The same type tabs, in the same order, as `ComputeSessionListPage`.
const typeFilterValues = [
  'all',
  'interactive',
  'batch',
  'inference',
  'system',
] as const;
type TypeFilterType = (typeof typeFilterValues)[number];

const toSessionType = (type: Exclude<TypeFilterType, 'all'>) =>
  type.toUpperCase() as 'INTERACTIVE' | 'BATCH' | 'INFERENCE' | 'SYSTEM';

// The query-level session node. It carries the masked fragment refs for both
// the table (`BAISessionNodesV2Fragment`) and the terminate modal
// (`TerminateSessionModalFragment`), so row selection / the terminate target
// list pass these nodes straight to the modal.
type ProjectSessionNode = NonNullable<
  ProjectAdminSessionPageQuery$data['scopedSessions']['items'][number]
>;

interface ProjectAdminSessionContentProps {
  projectId: string;
}

const ProjectAdminSessionContent: React.FC<ProjectAdminSessionContentProps> = ({
  projectId,
}) => {
  'use memo';
  const { t } = useTranslation();

  const [selectedSessionList, setSelectedSessionList] = useState<
    Array<ProjectSessionNode>
  >([]);
  const [terminateTargets, setTerminateTargets] = useState<
    Array<ProjectSessionNode>
  >([]);
  const [isTerminateOpen, setIsTerminateOpen] = useState(false);
  const isLabelable = useIsLabelableEntityType('session');
  const [labelingSession, setLabelingSession] =
    useState<SessionV2InList | null>(null);

  const location = useLocation();
  const webUINavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();

  const {
    variables: pageVariables,
    tablePaginationOption,
    setTablePaginationOption,
    order,
    setOrder,
    filter,
    setFilter,
    fetchKey,
    updateFetchKey,
    queryOptions,
  } = useBAIOffsetPageStateOnSearchParam<ScopedSessionFilter, SessionOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['name', 'state', 'createdAt', 'terminatedAt'],
  });

  const [queryParams, setQueryParams] = useQueryStates(
    {
      type: parseAsStringLiteral(typeFilterValues).withDefault('all'),
      statusCategory: parseAsStringLiteral(
        sessionStatusCategoryValues,
      ).withDefault('running'),
    },
    {
      history: 'replace',
    },
  );

  const statusBuckets = SESSION_V2_STATUS_BUCKETS;

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ProjectAdminSessionPage',
  );

  const queryVariables = {
    projectId,
    limit: pageVariables.limit,
    offset: pageVariables.offset,
    orderBy: pageVariables.orderBy,
    filter: {
      ...(pageVariables.filter ?? {}),
      state: {
        in: statusBuckets[
          queryParams.statusCategory
        ] as readonly SessionState[],
      },
      ...(queryParams.type === 'all'
        ? {}
        : { sessionType: { equals: toSessionType(queryParams.type) } }),
    },
    // The tab counts ignore the search filter and the status switch.
    countFilter: {
      state: { in: statusBuckets.running as readonly SessionState[] },
    },
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);

  const data = useLazyLoadQuery<ProjectAdminSessionPageQuery>(
    graphql`
      query ProjectAdminSessionPageQuery(
        $projectId: UUID!
        $filter: ScopedSessionFilter
        $orderBy: [SessionOrderBy!]
        $limit: Int
        $offset: Int
        $countFilter: ScopedSessionFilter
      ) {
        scopedSessions(
          scope: { projectIds: [$projectId] }
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          totalCount
          items {
            id
            entityId
            name
            state
            desiredState
            ...BAISessionNodesV2Fragment
            ...TerminateSessionModalFragment
          }
        }
        counts: scopedSessionAggregates(
          scope: [{ projectId: $projectId }]
          filter: $countFilter
          groupBy: { sessionType: {} }
        ) {
          total {
            count
          }
          groups {
            key {
              sessionType
            }
            count
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const sessionNodes = filterOutNullAndUndefined(data.scopedSessions.items);
  useSessionStatusPolling(sessionNodes);
  const total = data.scopedSessions.totalCount;
  const countEntry = data.counts[0];
  const sessionCounts: Record<TypeFilterType, number> = {
    all: countEntry?.total?.count ?? 0,
    interactive: 0,
    batch: 0,
    inference: 0,
    system: 0,
  };
  countEntry?.groups.forEach((group) => {
    const type = group.key.sessionType?.toLowerCase() as
      TypeFilterType | undefined;
    if (type && type in sessionCounts) sessionCounts[type] = group.count;
  });
  const typeLabels: Record<TypeFilterType, string> = {
    all: t('general.All'),
    interactive: t('session.Interactive'),
    batch: t('session.Batch'),
    inference: t('session.Inference'),
    system: t('session.System'),
  };

  const openTerminateModal = (targets: Array<ProjectSessionNode>) => {
    setTerminateTargets(targets);
    setIsTerminateOpen(true);
  };

  const isLoading =
    deferredQueryVariables !== queryVariables ||
    queryOptions.fetchKey !== fetchKey;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAITabs
        activeKey={queryParams.type}
        onChange={(key) => {
          setQueryParams({ type: key as TypeFilterType });
          setTablePaginationOption({ current: 1 });
          setSelectedSessionList([]);
        }}
        items={typeFilterValues.map((key) => ({
          key,
          label: typeLabels[key],
          endContent: (
            <BAITabCountBadge
              count={sessionCounts[key]}
              selected={queryParams.type === key}
            />
          ),
        }))}
      />
      <BAIFlex direction="row" justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm" align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={queryParams.statusCategory}
            onChange={(value) => {
              setQueryParams({
                statusCategory: value as typeof queryParams.statusCategory,
              });
              setTablePaginationOption({ current: 1 });
              setSelectedSessionList([]);
            }}
          >
            <BAISegmentedControlItem
              value="running"
              label={t('session.Running')}
            />
            <BAISegmentedControlItem
              value="finished"
              label={t('session.Finished')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<ScopedSessionFilter>
            filterProperties={[
              {
                key: 'entityId',
                propertyLabel: 'ID',
                type: 'uuid',
              },
              {
                key: 'name',
                propertyLabel: t('session.SessionName'),
                type: 'string',
              },
              {
                key: 'userId',
                propertyLabel: t('session.Owner'),
                type: 'uuid',
                renderInput: ({ onAddCondition, value, isDisabled }) => (
                  <Suspense fallback={<BAISelect disabled loading />}>
                    <BAIScopedUserSelect
                      scope={{ projectIds: [projectId] }}
                      valuePropName="id"
                      label={t('session.Owner')}
                      isLabelHidden
                      value={value}
                      isDisabled={isDisabled}
                      onChange={(next, option) =>
                        onAddCondition(
                          next as string | undefined,
                          Array.isArray(option)
                            ? option[0]?.label
                            : option?.label,
                        )
                      }
                    />
                  </Suspense>
                ),
              },
              ...(isLabelable
                ? [
                    {
                      key: 'labels.some.key',
                      propertyLabel: t('entityLabel.LabelKey'),
                      type: 'string' as const,
                    },
                    {
                      key: 'labels.some.value',
                      propertyLabel: t('entityLabel.LabelValue'),
                      type: 'string' as const,
                    },
                  ]
                : []),
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setSelectedSessionList([]);
            }}
          />
        </BAIFlex>
        <BAIFlex gap={'xs'}>
          {selectedSessionList.length > 0 && (
            <>
              <BAISelectionLabel
                count={selectedSessionList.length}
                onClearSelection={() => setSelectedSessionList([])}
              />
              <BAIEntityLabelBulkEditButton
                entityType="session"
                targets={selectedSessionList.map((session) => ({
                  entityId: session.entityId,
                  name: session.name,
                }))}
                onLabelsChanged={() => updateFetchKey()}
              />
              <IconButton
                label={t('session.TerminateSession')}
                tooltip={t('session.TerminateSession')}
                icon={<PowerOffIcon color="var(--color-error)" />}
                onClick={() => openTerminateModal(selectedSessionList)}
              />
            </>
          )}
          <AutoUpdateFetchKeyButton
            settingId="project-admin-session"
            defaultAutoUpdateDelay={15_000}
            loading={isLoading}
            value={fetchKey}
            onChange={(next) => updateFetchKey(next)}
          />
        </BAIFlex>
      </BAIFlex>
      <BAISessionNodesV2
        onEditLabels={isLabelable ? setLabelingSession : undefined}
        showLabelsByDefault
        onLabelClick={(label) => {
          setFilter(toEntityLabelFilter(label));
          setSelectedSessionList([]);
        }}
        sessionsFrgmt={sessionNodes}
        onRow={(session) =>
          getRowOpenProps(() => {
            const params = new URLSearchParams(location.search);
            params.set('sessionDetail', session.entityId);
            webUINavigate(
              {
                pathname: location.pathname,
                hash: location.hash,
                search: params.toString(),
              },
              { replace: true },
            );
          })
        }
        loading={isLoading}
        order={order as (typeof availableSessionV2SorterValues)[number]}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
        }}
        rowSelection={{
          type: 'checkbox',
          preserveSelectedRowKeys: true,
          getCheckboxProps(record) {
            const status = record.state;
            return {
              disabled:
                !!status &&
                ['TERMINATED', 'CANCELLED', 'TERMINATING'].includes(status),
            };
          },
          onChange: (selectedRowKeys) => {
            handleRowSelectionChange(
              selectedRowKeys,
              sessionNodes,
              setSelectedSessionList,
            );
          },
          selectedRowKeys: selectedSessionList.map((session) => session.id),
        }}
        customizeColumns={(cols) =>
          // Owner sits right after the name, so it shows without scrolling.
          cols.flatMap((col) => {
            if (col.key === 'owner') return [];
            if (col.key !== 'name') return [col];
            const nameColumn: typeof col = {
              ...col,
              render: (_value, session) => {
                const status = session.state;
                const isTerminated =
                  !!status &&
                  ['TERMINATED', 'CANCELLED', 'TERMINATING'].includes(status);
                // Recover the query-level node (which carries the terminate
                // modal's fragment ref) from the masked table row by id.
                const targetNode = sessionNodes.find(
                  (node) => node.id === session.id,
                );
                return (
                  <BAINameActionCell
                    title={session.name}
                    showActions="always"
                    to={buildProjectPath(`session/${session.entityId}`)}
                    actions={filterOutEmpty([
                      {
                        key: 'terminate',
                        title: t('session.TerminateSession'),
                        icon: <PowerOffIcon />,
                        type: 'danger' as const,
                        disabled: isTerminated || !targetNode,
                        onClick: () =>
                          targetNode && openTerminateModal([targetNode]),
                      },
                    ])}
                  />
                );
              },
            };
            return [
              nameColumn,
              ...cols.filter((column) => column.key === 'owner'),
            ];
          })
        }
        pagination={{
          current: tablePaginationOption.current,
          pageSize: tablePaginationOption.pageSize,
          total,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
        }}
        tableSettings={{
          columnOverrides: columnOverrides,
          // BAISessionNodesV2 hides these columns by default
          // (defaultHidden: true) to keep the shared component compact for
          // future consumers. Intentionally override them to visible here so
          // this page matches the default-visible columns of the v1 admin
          // session list (AdminComputeSessionList).
          defaultColumnOverrides: {
            environment: { hidden: false },
            resourceGroup: { hidden: false },
            sessionType: { hidden: false },
            clusterMode: { hidden: false },
            createdAt: { hidden: false },
          },
          onColumnOverridesChange: setColumnOverrides,
        }}
      />
      <BAIEntityLabelSettingModal
        open={!!labelingSession}
        entityType="session"
        targets={
          labelingSession
            ? [
                {
                  entityId: labelingSession.entityId,
                  name: labelingSession.name,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingSession?.entityLabels}
        onRequestClose={(success) => {
          setLabelingSession(null);
          if (success) updateFetchKey();
        }}
      />
      <TerminateSessionModal
        open={isTerminateOpen}
        sessionFrgmts={terminateTargets}
        onRequestClose={(success, failedSessionIds) => {
          setIsTerminateOpen(false);
          if (success) {
            // Keep the sessions that failed selected so the next terminate
            // retries them.
            setSelectedSessionList(
              terminateTargets.filter((session) =>
                failedSessionIds?.includes(session.entityId),
              ),
            );
            updateFetchKey();
          }
        }}
      />
    </BAIFlex>
  );
};

const ProjectAdminSessionPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const currentProject = useCurrentProjectValue();

  return (
    <>
      <BAICard
        variant="borderless"
        title={t('webui.menu.ProjectSessions')}
        styles={{
          header: { borderBottom: 'none' },
          body: { paddingTop: 0 },
        }}
      >
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            {currentProject.id ? (
              <ProjectAdminSessionContent
                key={currentProject.id}
                projectId={currentProject.id}
              />
            ) : (
              <BAISkeleton />
            )}
          </Suspense>
        </BAIErrorBoundary>
      </BAICard>
      <SessionDetailAndContainerLogOpenerLegacy
        project={toProjectContext(currentProject)}
      />
    </>
  );
};

export default ProjectAdminSessionPage;
