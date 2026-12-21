/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminComputeSessionListQuery as AdminComputeSessionListQueryType,
  AdminComputeSessionListQuery$data,
} from '../../../__generated__/AdminComputeSessionListQuery.graphql';
import { App } from '../../../app-shim';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAITabs from '../../../components/BAITabs';
import TerminateSessionModal from '../../../components/ComputeSessionNodeItems/TerminateSessionModal';
import SessionNodes, {
  availableSessionSorterValues,
} from '../../../components/SessionNodes';
import SessionResourceGrid from '../../../components/SessionResourceGrid';
import { handleRowSelectionChange } from '../../../helper';
import { liftProjectPredicate } from '../../../helper/adminSessionProjectLift';
import { ExtractResultValue } from '../../../helper/resultTypes';
import { buildSessionExportFilter } from '../../../helper/sessionExportFilter';
import { useWebUINavigate } from '../../../hooks';
import { useCurrentUserRole } from '../../../hooks/backendai';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useCSVExport } from '../../../hooks/useCSVExport';
import WebMCPSessionListTools from '../../ComputeSessionListPage/components/WebMCPSessionListTools';
import { Banner } from '@lablup/ui-common/Banner';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIAdminProjectSelect,
  BAIFlex,
  BAIPropertyFilter,
  BAIResourceUnitGridSkeleton,
  BAISelectionLabel,
  BAITabCountBadge,
  filterOutEmpty,
  filterOutNullAndUndefined,
  mergeFilterValues,
  useBAILogger,
  useFetchKey,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import { assign, castArray, isEmpty, isNumber, map, omit } from 'lodash-es';
import { LayoutGridIcon, PowerOffIcon, TableIcon } from 'lucide-react';
import {
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from 'nuqs';
import { Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';
import { useLocation } from 'react-router-dom';

const typeFilterValues = [
  'all',
  'interactive',
  'batch',
  'inference',
  'system',
] as const;
type TypeFilterType = (typeof typeFilterValues)[number];

// Extract the success value type from Result
type ComputeSessionNodesData = ExtractResultValue<
  AdminComputeSessionListQuery$data['computeSessionNodeResult']
>;

type SessionNode = NonNullableNodeOnEdges<ComputeSessionNodesData>;

// Passed as query variables: inlining these in the graphql tag needs `\"`
// escapes, and a tagged template whose cooked text differs from its raw text
// makes the React Compiler bail out of the whole component (FR-3510 symptom).
const NOT_FINISHED_FILTER = 'status != "TERMINATED" & status != "CANCELLED"';
// `ComputeSessionNode.result` is `SessionResult.name` server-side.
const SESSION_RESULTS = ['UNDEFINED', 'SUCCESS', 'FAILURE'];

const COUNT_FILTERS = {
  all: NOT_FINISHED_FILTER,
  interactive: `${NOT_FINISHED_FILTER} & type == "interactive"`,
  inference: `${NOT_FINISHED_FILTER} & type == "inference"`,
  batch: `${NOT_FINISHED_FILTER} & type == "batch"`,
  system: `${NOT_FINISHED_FILTER} & type == "system"`,
};

export const AdminComputeSessionListQuery = graphql`
  query AdminComputeSessionListQuery(
    $first: Int = 20
    $offset: Int = 0
    $filter: String
    $order: String
    $filterForAllCount: String
    $filterForInteractiveCount: String
    $filterForInferenceCount: String
    $filterForBatchCount: String
    $filterForSystemCount: String
  ) {
    computeSessionNodeResult: compute_session_nodes(
      first: $first
      offset: $offset
      filter: $filter
      order: $order
    ) @catch(to: RESULT) {
      edges @required(action: THROW) {
        node @required(action: THROW) {
          id @required(action: THROW)
          name @required(action: THROW)
          ...SessionNodesFragment
          ...TerminateSessionModalFragment
          ...WebMCPSessionListToolsFragment
        }
      }
      count
    }
    all: compute_session_nodes(
      first: 0
      offset: 0
      filter: $filterForAllCount
    ) {
      count
    }
    interactive: compute_session_nodes(
      first: 0
      offset: 0
      filter: $filterForInteractiveCount
    ) {
      count
    }
    inference: compute_session_nodes(
      first: 0
      offset: 0
      filter: $filterForInferenceCount
    ) {
      count
    }
    batch: compute_session_nodes(
      first: 0
      offset: 0
      filter: $filterForBatchCount
    ) {
      count
    }
    system: compute_session_nodes(
      first: 0
      offset: 0
      filter: $filterForSystemCount
    ) {
      count
    }
  }
`;

export const ADMIN_SESSION_LIST_DEFAULT_PAGE_SIZE = 10;

export const adminSessionListParsers = {
  order: parseAsStringLiteral(availableSessionSorterValues),
  filter: parseAsString.withDefault(''),
  type: parseAsStringLiteral(typeFilterValues).withDefault('all'),
  statusCategory: parseAsStringLiteral(['running', 'finished']).withDefault(
    'running',
  ),
  view: parseAsStringLiteral(['table', 'grid']).withDefault('table'),
};

export type AdminComputeSessionListState = {
  queryParams: inferParserType<typeof adminSessionListParsers>;
  tablePaginationOption: { current: number; pageSize: number };
};

const statusFilterOf = (
  statusCategory: AdminComputeSessionListState['queryParams']['statusCategory'],
) =>
  statusCategory === 'running'
    ? NOT_FINISHED_FILTER
    : 'status == "TERMINATED" | status == "CANCELLED"';

const typeFilterOf = (type: TypeFilterType) =>
  type === 'all' ? undefined : `type == "${type}"`;

// scopeId is intentionally omitted so superadmin sees all sessions across all projects/domains
export const adminComputeSessionListVariablesOf = ({
  queryParams,
  tablePaginationOption: { current, pageSize },
}: AdminComputeSessionListState): AdminComputeSessionListQueryType['variables'] => ({
  offset: current > 1 ? (current - 1) * pageSize : 0,
  first: pageSize,
  filter: mergeFilterValues([
    statusFilterOf(queryParams.statusCategory),
    queryParams.filter,
    typeFilterOf(queryParams.type),
  ]),
  order: queryParams.order || '-created_at',
  filterForAllCount: COUNT_FILTERS.all,
  filterForInteractiveCount: COUNT_FILTERS.interactive,
  filterForInferenceCount: COUNT_FILTERS.inference,
  filterForBatchCount: COUNT_FILTERS.batch,
  filterForSystemCount: COUNT_FILTERS.system,
});

interface AdminComputeSessionListProps {
  queryRef: PreloadedQuery<AdminComputeSessionListQueryType>;
  listState: AdminComputeSessionListState;
  onReload: (
    listState: AdminComputeSessionListState,
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  onChangeView: (
    view: AdminComputeSessionListState['queryParams']['view'],
  ) => void;
}

const AdminComputeSessionList: React.FC<AdminComputeSessionListProps> = ({
  queryRef,
  listState,
  onReload,
  onChangeView,
}) => {
  'use memo';

  const userRole = useCurrentUserRole();

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webUINavigate = useWebUINavigate();
  const location = useLocation();
  const [selectedSessionList, setSelectedSessionList] = useState<
    Array<SessionNode>
  >([]);
  const [isOpenTerminateModal, setOpenTerminateModal] = useState(false);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AdminComputeSessionListPage',
  );
  const [experimentalSessionResourceGrid] = useBAISettingUserState(
    'experimental_session_resource_grid',
  );

  const { supportedFields, exportCSV } = useCSVExport('sessions');

  const { queryParams, tablePaginationOption } = listState;

  // `view` is page-level state, not per-tab — excluded from the snapshots
  // and re-applied on tab change so switching tabs cannot flip the mode.
  const queryMapRef = useRef<
    Record<
      string,
      {
        queryParams: Omit<AdminComputeSessionListState['queryParams'], 'view'>;
        tablePaginationOption: AdminComputeSessionListState['tablePaginationOption'];
      }
    >
  >({
    [queryParams.type]: {
      queryParams: omit(queryParams, ['view']),
      tablePaginationOption,
    },
  });

  useEffect(() => {
    queryMapRef.current[queryParams.type] = {
      queryParams: omit(queryParams, ['view']),
      tablePaginationOption,
    };
  }, [queryParams, tablePaginationOption]);

  const isNotRunningCategory = (status?: string | null) => {
    return status === 'TERMINATED' || status === 'CANCELLED';
  };

  const [fetchKey, updateFetchKey] = useFetchKey();

  // The grid's legacy compute_session_list has no `project_id` queryfilter
  // field — lift the filter UI's project condition to the query's group_id
  // argument when that is provably semantics-preserving; anything else
  // passes through and surfaces as the grid's error banner (see
  // helper/adminSessionProjectLift.ts).
  const { projectId: gridProjectId, remainder: gridUserFilter } =
    liftProjectPredicate(queryParams.filter ?? '');
  const gridFilter = mergeFilterValues([
    statusFilterOf(queryParams.statusCategory),
    gridUserFilter,
    typeFilterOf(queryParams.type),
  ]);

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const deferredFetchKey = useDeferredValue(fetchKey);

  const data = usePreloadedQuery<AdminComputeSessionListQueryType>(
    AdminComputeSessionListQuery,
    deferredQueryRef,
  );

  const { computeSessionNodeResult, ...sessionCounts } = data;
  const compute_session_nodes = computeSessionNodeResult.ok
    ? computeSessionNodeResult.value
    : null;
  const sessionNodes = filterOutNullAndUndefined(
    compute_session_nodes?.edges.map((e) => e?.node),
  );
  const defaultColumnOverrides = {
    sessionId: { hidden: false },
    environment: { hidden: false },
    resourceGroup: { hidden: false },
    type: { hidden: false },
    cluster_mode: { hidden: false },
    created_at: { hidden: false },
    project_id: { hidden: false },
    // Only the Finished category has a termination time to show.
    ...(queryParams.statusCategory === 'finished'
      ? { terminated_at: { hidden: false } }
      : {}),
  };

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAITabs
        activeKey={queryParams.type}
        onChange={(key) => {
          const storedQuery = queryMapRef.current[key] ?? {
            queryParams: { order: null, filter: '', statusCategory: 'running' },
            tablePaginationOption: { ...tablePaginationOption, current: 1 },
          };
          onReload({
            queryParams: {
              ...storedQuery.queryParams,
              type: key as TypeFilterType,
              view: queryParams.view,
            },
            tablePaginationOption: storedQuery.tablePaginationOption,
          });
          setSelectedSessionList([]);
        }}
        items={map(
          {
            all: t('general.All'),
            interactive: t('session.Interactive'),
            batch: t('session.Batch'),
            inference: t('session.Inference'),
            system: t('session.System'),
          },
          (label, key) => {
            const count =
              sessionCounts[key as keyof typeof sessionCounts]?.count ?? 0;
            return {
              key,
              label,
              endContent: (
                <BAITabCountBadge
                  count={count}
                  selected={queryParams.type === key}
                />
              ),
            };
          },
        )}
      />
      <BAIFlex direction="column" align="stretch" gap={'sm'}>
        <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
          <BAIFlex
            gap={'sm'}
            align="start"
            style={{
              flexShrink: 1,
            }}
            wrap="wrap"
          >
            <BAISegmentedControl
              value={queryParams.statusCategory}
              onChange={(value) => {
                onReload({
                  queryParams: {
                    ...queryParams,
                    statusCategory: value as typeof queryParams.statusCategory,
                  },
                  tablePaginationOption: {
                    ...tablePaginationOption,
                    current: 1,
                  },
                });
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
            <BAIPropertyFilter
              filterProperties={filterOutEmpty([
                {
                  // Matches the session's row UUID (queryfilter `id`), not the
                  // base64 GraphQL global ID the node exposes as `id`.
                  key: 'id',
                  propertyLabel: t('session.SessionId'),
                  type: 'uuid',
                },
                {
                  // `project_id` is the compute_session queryfilter field
                  // mapped to the session's group (project) UUID.
                  key: 'project_id',
                  propertyLabel: t('data.Project'),
                  type: 'string',
                  defaultOperator: '==',
                  renderInput: ({ onAddCondition, value, isDisabled }) => (
                    <BAIAdminProjectSelect
                      // The filter row already prints the property label.
                      label={t('data.Project')}
                      isLabelHidden
                      value={value}
                      isDisabled={isDisabled}
                      onChange={(value, option) => {
                        // P3C-1: the second argument survives on this wrapper so
                        // the condition tag stays human-readable (project name)
                        // while the UUID serializes into the filter.
                        onAddCondition(
                          value as string | undefined,
                          castArray(option ?? [])[0]?.label,
                        );
                      }}
                    />
                  ),
                },
                {
                  key: 'name',
                  propertyLabel: t('session.SessionName'),
                  type: 'string',
                },
                {
                  key: 'scaling_group',
                  propertyLabel: t('session.ResourceGroup'),
                  type: 'string',
                },
                {
                  key: 'agent_ids',
                  propertyLabel: t('session.Agent'),
                  type: 'string',
                },
                {
                  key: 'user_email',
                  propertyLabel: t('session.launcher.OwnerEmail'),
                  type: 'string',
                },
                {
                  key: 'full_name',
                  propertyLabel: t('credential.FullName'),
                  type: 'string',
                },
                {
                  // `group_name` matches the project's NAME; `project_id`
                  // above matches its UUID through the project select.
                  key: 'group_name',
                  propertyLabel: t('session.ProjectName'),
                  type: 'string',
                },
                {
                  key: 'access_key',
                  propertyLabel: t('general.AccessKey'),
                  type: 'string',
                },
                {
                  key: 'images',
                  propertyLabel: t('session.launcher.Environments'),
                  type: 'string',
                },
                {
                  key: 'status_info',
                  propertyLabel: t('session.StatusInfo'),
                  type: 'string',
                },
                {
                  key: 'result',
                  propertyLabel: t('session.Result'),
                  type: 'string',
                  strictSelection: true,
                  defaultOperator: '==',
                  options: map(SESSION_RESULTS, (result) => ({
                    label: result,
                    value: result,
                  })),
                },
                {
                  key: 'cluster_mode',
                  propertyLabel: t('session.ClusterMode'),
                  type: 'string',
                  strictSelection: true,
                  defaultOperator: '==',
                  options: [
                    {
                      label: t('session.launcher.SingleNode'),
                      value: 'single-node',
                    },
                    {
                      label: t('session.launcher.MultiNode'),
                      value: 'multi-node',
                    },
                  ],
                },
                {
                  key: 'priority',
                  propertyLabel: t('session.Priority'),
                  type: 'number',
                },
                {
                  key: 'created_at',
                  propertyLabel: t('session.CreatedAt'),
                  type: 'datetime',
                },
                {
                  key: 'terminated_at',
                  propertyLabel: t('session.TerminatedAt'),
                  type: 'datetime',
                },
              ])}
              value={queryParams.filter || undefined}
              onChange={(value) => {
                onReload({
                  queryParams: { ...queryParams, filter: value || '' },
                  tablePaginationOption: {
                    ...tablePaginationOption,
                    current: 1,
                  },
                });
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
                <IconButton
                  label={t('session.TerminateSession')}
                  tooltip={t('session.TerminateSession')}
                  icon={<PowerOffIcon color="var(--color-error)" />}
                  onClick={() => {
                    setOpenTerminateModal(true);
                  }}
                />
              </>
            )}
            {experimentalSessionResourceGrid && (
              <BAISegmentedControl
                aria-label={t('session.resourceGrid.ViewMode')}
                value={queryParams.view}
                onChange={(value) => onChangeView(value as 'table' | 'grid')}
              >
                <Tooltip content={t('session.resourceGrid.TableView')}>
                  <BAISegmentedControlItem
                    value="table"
                    label={t('session.resourceGrid.TableView')}
                    isLabelHidden
                    icon={<TableIcon size="1em" />}
                  />
                </Tooltip>
                <Tooltip content={t('session.resourceGrid.GridView')}>
                  <BAISegmentedControlItem
                    value="grid"
                    label={t('session.resourceGrid.GridView')}
                    isLabelHidden
                    icon={<LayoutGridIcon size="1em" />}
                  />
                </Tooltip>
              </BAISegmentedControl>
            )}
            <AutoUpdateFetchKeyButton
              settingId="admin-session-list"
              defaultAutoUpdateDelay={15_000}
              loading={isPending || deferredFetchKey !== fetchKey}
              value={fetchKey}
              onChange={(newFetchKey) => {
                updateFetchKey(newFetchKey);
                onReload(listState, { fetchPolicy: 'network-only' });
              }}
            />
          </BAIFlex>
        </BAIFlex>
        {experimentalSessionResourceGrid && queryParams.view === 'grid' ? (
          // Keyed by the UNdeferred filter/order: a change remounts the
          // boundary so its fallback shows immediately, instead of the
          // refetch being held hidden until the next poll commit. The
          // fetchKey stays deferred so poll refreshes never flash.
          <Suspense
            key={`${gridFilter ?? ''}:${gridProjectId ?? ''}:${queryRef.variables.order ?? ''}`}
            fallback={<BAIResourceUnitGridSkeleton />}
          >
            <SessionResourceGrid
              filter={gridFilter}
              projectId={gridProjectId}
              order={queryRef.variables.order ?? undefined}
              fetchKey={deferredFetchKey}
              onClickSession={(sessionId) => {
                const newSearchParams = new URLSearchParams(location.search);
                newSearchParams.set('sessionDetail', sessionId);
                webUINavigate({
                  pathname: location.pathname,
                  hash: location.hash,
                  search: newSearchParams.toString(),
                });
              }}
            />
          </Suspense>
        ) : computeSessionNodeResult.ok ? (
          <>
            <WebMCPSessionListTools
              sessionsFrgmt={sessionNodes}
              columnOverrides={{
                ...defaultColumnOverrides,
                ...columnOverrides,
              }}
              page={tablePaginationOption.current}
              pageSize={tablePaginationOption.pageSize}
              total={compute_session_nodes?.count}
              pending={isPending}
              viewParams={omit(queryParams, 'view')}
            />
            <SessionNodes
              order={queryParams.order}
              onClickSessionName={(session) => {
                const newSearchParams = new URLSearchParams(location.search);
                newSearchParams.set('sessionDetail', session.row_id);
                webUINavigate(
                  {
                    pathname: location.pathname,
                    hash: location.hash,
                    search: newSearchParams.toString(),
                  },
                  {
                    state: {
                      sessionDetailDrawerFrgmt: session,
                      createdAt: new Date().toISOString(),
                    },
                  },
                );
              }}
              loading={isPending}
              rowSelection={{
                type: 'checkbox',
                preserveSelectedRowKeys: true,
                getCheckboxProps(record) {
                  return {
                    disabled: isNotRunningCategory(record.status),
                  };
                },
                onChange: (selectedRowKeys) => {
                  handleRowSelectionChange(
                    selectedRowKeys,
                    sessionNodes,
                    setSelectedSessionList,
                  );
                },
                selectedRowKeys: map(selectedSessionList, (i) => i.id),
              }}
              sessionsFrgmt={sessionNodes}
              pagination={{
                pageSize: tablePaginationOption.pageSize,
                current: tablePaginationOption.current,
                total: compute_session_nodes?.count ?? 0,
                onChange: (current, pageSize) => {
                  if (isNumber(current) && isNumber(pageSize)) {
                    onReload({
                      queryParams,
                      tablePaginationOption: { current, pageSize },
                    });
                  }
                },
              }}
              onChangeOrder={(order) => {
                onReload({
                  queryParams: { ...queryParams, order: order ?? null },
                  tablePaginationOption,
                });
              }}
              tableSettings={{
                columnOverrides: columnOverrides,
                defaultColumnOverrides,
                onColumnOverridesChange: setColumnOverrides,
              }}
              exportSettings={
                !isEmpty(supportedFields) &&
                (userRole === 'superadmin' || userRole === 'admin')
                  ? {
                      supportedFields,
                      onExport: async (selectedExportKeys) => {
                        const csvFilter: Record<string, unknown> = {};
                        if (queryParams.statusCategory === 'finished') {
                          csvFilter.status = ['TERMINATED', 'CANCELLED'];
                        } else {
                          csvFilter.status = [
                            'PENDING',
                            'SCHEDULED',
                            'PREPARING',
                            'PREPARED',
                            'CREATING',
                            'PULLING',
                            'RESTARTING',
                            'RUNNING',
                            'TERMINATING',
                            'ERROR',
                          ];
                        }
                        if (queryParams.type && queryParams.type !== 'all') {
                          csvFilter.session_type = [queryParams.type];
                        }
                        // Forward every table condition the export endpoint can
                        // express; the rest is dropped, so the CSV stays a
                        // superset of the table and never a subset (FR-3915).
                        assign(
                          csvFilter,
                          buildSessionExportFilter(queryParams.filter),
                        );
                        await exportCSV(selectedExportKeys, csvFilter).catch(
                          (err) => {
                            message.error(t('general.ErrorOccurred'));
                            logger.error(err);
                          },
                        );
                      },
                    }
                  : undefined
              }
            />
          </>
        ) : (
          <Banner
            role="alert"
            status="error"
            title={t('error.FailedToLoadTableData')}
          />
        )}
      </BAIFlex>
      <TerminateSessionModal
        open={isOpenTerminateModal}
        sessionFrgmts={selectedSessionList}
        onRequestClose={(success) => {
          setOpenTerminateModal(false);
          if (success) {
            setSelectedSessionList([]);
          }
        }}
      />
    </BAIFlex>
  );
};

export default AdminComputeSessionList;
