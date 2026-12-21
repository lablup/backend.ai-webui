/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminComputeSessionListQuery,
  AdminComputeSessionListQuery$data,
  AdminSessionFilter,
  ScopedSessionFilter,
  SessionOrderBy,
  SessionState,
} from '../../../__generated__/AdminComputeSessionListQuery.graphql';
import { App } from '../../../app-shim';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAITabs from '../../../components/BAITabs';
import TerminateSessionModal from '../../../components/ComputeSessionNodeItems/TerminateSessionModal';
import { getSessionFilterProperties } from '../../../components/ComputeSessionNodeItems/sessionFilterProperties';
import SessionNodes, {
  availableSessionSorterValues,
} from '../../../components/SessionNodes';
import { handleRowSelectionChange } from '../../../helper';
import { SESSION_V2_STATUS_BUCKETS } from '../../../helper/sessionStatusBuckets';
import { useCurrentDomain, useWebUINavigate } from '../../../hooks';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { useCSVExport } from '../../../hooks/useCSVExport';
import {
  useEffectiveUserRole,
  useIsSuperAdmin,
} from '../../../hooks/useIsDomainAdmin';
import { useSessionStatusPolling } from '../../../hooks/useSessionStatusPolling';
import WebMCPSessionListTools from '../../ComputeSessionListPage/components/WebMCPSessionListTools';
import { IconButton } from '@lablup/ui-common/IconButton';
import {
  BAIAdminProjectSelect,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAISelectionLabel,
  BAITabCountBadge,
  combineFilters,
  filterOutNullAndUndefined,
  useBAILogger,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PowerOffIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

const typeFilterValues = [
  'all',
  'interactive',
  'batch',
  'inference',
  'system',
] as const;
type TypeFilterType = (typeof typeFilterValues)[number];

type SessionNode = NonNullable<
  AdminComputeSessionListQuery$data['adminSessions']
>['items'][number];

const toSessionType = (type: Exclude<TypeFilterType, 'all'>) =>
  type.toUpperCase() as 'INTERACTIVE' | 'BATCH' | 'INFERENCE' | 'SYSTEM';

const AdminComputeSessionList = () => {
  'use memo';

  const userRole = useEffectiveUserRole();
  // A superadmin searches every session; a domain admin the sessions of the
  // own domain, which the admin searches refuse.
  const isSuperAdmin = useIsSuperAdmin();
  const { id: currentDomainId } = useCurrentDomain();
  // An empty id is no UUID; a superadmin request skips the scoped fields anyway.
  const scopedDomainIds = currentDomainId ? [currentDomainId] : [];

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

  const { supportedFields, exportCSV } = useCSVExport('sessions');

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
  } = useBAIOffsetPageStateOnSearchParam<AdminSessionFilter, SessionOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: [
      'name',
      'state',
      'tier',
      'priority',
      'createdAt',
      'terminatedAt',
    ],
  });

  const [queryParams, setQueryParams] = useQueryStates(
    {
      type: parseAsStringLiteral(typeFilterValues).withDefault('all'),
      statusCategory: parseAsStringLiteral(['running', 'finished']).withDefault(
        'running',
      ),
    },
    {
      history: 'replace',
    },
  );

  const queryMapRef = useRef({
    [queryParams.type]: {
      queryParams,
      order,
      filter,
      tablePaginationOption,
    },
  });

  useEffect(() => {
    queryMapRef.current[queryParams.type] = {
      queryParams,
      order,
      filter,
      tablePaginationOption,
    };
  }, [queryParams, order, filter, tablePaginationOption]);

  const isNotRunningCategory = (status?: string | null) => {
    return status === 'TERMINATED' || status === 'CANCELLED';
  };

  const unfinishedFilter: AdminSessionFilter = {
    state: {
      in: SESSION_V2_STATUS_BUCKETS.running as readonly SessionState[],
    },
  };
  const countFilter = (type?: Exclude<TypeFilterType, 'all'>) =>
    combineFilters<AdminSessionFilter>([
      unfinishedFilter,
      type ? { sessionType: { equals: toSessionType(type) } } : null,
    ]);

  const queryVariables = {
    offset: pageVariables.offset,
    limit: pageVariables.limit,
    orderBy: pageVariables.orderBy,
    filter: combineFilters<AdminSessionFilter>([
      {
        state: {
          in: SESSION_V2_STATUS_BUCKETS[
            queryParams.statusCategory
          ] as readonly SessionState[],
        },
      },
      pageVariables.filter,
      queryParams.type === 'all'
        ? null
        : { sessionType: { equals: toSessionType(queryParams.type) } },
    ]),
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);

  const queryRef = useLazyLoadQuery<AdminComputeSessionListQuery>(
    graphql`
      query AdminComputeSessionListQuery(
        $limit: Int
        $offset: Int
        $filter: AdminSessionFilter
        $scopedFilter: ScopedSessionFilter
        $orderBy: [SessionOrderBy!]
        $countFilter: AdminSessionFilter
        $scopedCountFilter: ScopedSessionFilter
        $isSuperAdmin: Boolean!
        $scope: SessionScope!
        $aggregateScope: [SessionAggregateScope!]!
      ) {
        adminSessions(
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @include(if: $isSuperAdmin) {
          totalCount
          items {
            id
            entityId
            name
            state
            desiredState
            ...SessionNodesFragment
            ...TerminateSessionModalFragment
            ...WebMCPSessionListToolsFragment
          }
        }
        scopedSessions(
          scope: $scope
          filter: $scopedFilter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @skip(if: $isSuperAdmin) {
          totalCount
          items {
            id
            entityId
            name
            state
            desiredState
            ...SessionNodesFragment
            ...TerminateSessionModalFragment
            ...WebMCPSessionListToolsFragment
          }
        }
        counts: adminSessionAggregate(
          filter: $countFilter
          groupBy: { sessionType: {} }
        ) @include(if: $isSuperAdmin) {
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
        scopedCounts: scopedSessionAggregates(
          scope: $aggregateScope
          filter: $scopedCountFilter
          groupBy: { sessionType: {} }
        ) @skip(if: $isSuperAdmin) {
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
    {
      ...deferredQueryVariables,
      scopedFilter: deferredQueryVariables.filter as ScopedSessionFilter,
      countFilter: countFilter(),
      scopedCountFilter: countFilter() as ScopedSessionFilter,
      isSuperAdmin,
      scope: { domainIds: scopedDomainIds },
      aggregateScope: scopedDomainIds.map((domainId) => ({ domainId })),
    },
    queryOptions,
  );

  const adminSessions = queryRef.adminSessions ?? queryRef.scopedSessions;
  const countsSource = queryRef.counts ?? queryRef.scopedCounts?.[0];
  const counts = {
    total: { count: countsSource?.total?.count ?? 0 },
    groups: countsSource?.groups ?? [],
  };
  const sessionNodes = filterOutNullAndUndefined(adminSessions?.items ?? []);
  useSessionStatusPolling(sessionNodes);
  const sessionCounts: Record<TypeFilterType, number> = {
    all: counts.total.count,
    interactive: 0,
    batch: 0,
    inference: 0,
    system: 0,
  };
  counts.groups.forEach((group) => {
    const type = group.key.sessionType?.toLowerCase() as
      TypeFilterType | undefined;
    if (type && type in sessionCounts) sessionCounts[type] = group.count;
  });
  const defaultColumnOverrides = {
    sessionId: { hidden: false },
    environment: { hidden: false },
    resourceGroup: { hidden: false },
    sessionType: { hidden: false },
    clusterMode: { hidden: false },
    createdAt: { hidden: false },
    project: { hidden: false },
    // Only the Finished category has a termination time to show.
    ...(queryParams.statusCategory === 'finished'
      ? { terminatedAt: { hidden: false } }
      : {}),
  };

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAITabs
        activeKey={queryParams.type}
        onChange={(key) => {
          const storedQuery = queryMapRef.current[key] || {
            queryParams: {
              statusCategory: 'running' as const,
            },
            order: undefined,
            filter: undefined,
            tablePaginationOption: undefined,
          };
          // Set to null first to reset to default values
          setQueryParams(null);
          setQueryParams({
            ...storedQuery.queryParams,
            type: key as TypeFilterType,
          });
          setOrder(storedQuery.order);
          setFilter(storedQuery.filter);
          setTablePaginationOption(
            storedQuery.tablePaginationOption || { current: 1 },
          );
          setSelectedSessionList([]);
        }}
        items={_.map(
          {
            all: t('general.All'),
            interactive: t('session.Interactive'),
            batch: t('session.Batch'),
            inference: t('session.Inference'),
            system: t('session.System'),
          },
          (label, key) => {
            const count = sessionCounts[key as TypeFilterType];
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
            <BAIGraphQLPropertyFilter<AdminSessionFilter>
              filterProperties={[
                ...getSessionFilterProperties(t),
                {
                  key: 'projectId',
                  propertyLabel: t('data.Project'),
                  type: 'uuid',
                  fixedOperator: 'equals',
                  renderInput: ({ onAddCondition, value, isDisabled }) => (
                    <BAIAdminProjectSelect
                      scopeDomainId={isSuperAdmin ? undefined : currentDomainId}
                      // The filter row already prints the property label.
                      label={t('data.Project')}
                      isLabelHidden
                      value={value}
                      isDisabled={isDisabled}
                      onChange={(value, option) => {
                        // The second argument keeps the condition tag
                        // human-readable (project name) while the UUID
                        // serializes into the filter.
                        onAddCondition(
                          value as string | undefined,
                          _.castArray(option ?? [])[0]?.label,
                        );
                      }}
                    />
                  ),
                },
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
            <AutoUpdateFetchKeyButton
              settingId="admin-session-list"
              defaultAutoUpdateDelay={15_000}
              loading={
                deferredQueryVariables !== queryVariables ||
                queryOptions.fetchKey !== fetchKey
              }
              value={fetchKey}
              onChange={(newFetchKey) => {
                updateFetchKey(newFetchKey);
              }}
            />
          </BAIFlex>
        </BAIFlex>
        {
          <>
            <WebMCPSessionListTools
              sessionsFrgmt={sessionNodes}
              columnOverrides={{
                ...defaultColumnOverrides,
                ...columnOverrides,
              }}
              page={tablePaginationOption.current}
              pageSize={tablePaginationOption.pageSize}
              total={adminSessions?.totalCount ?? 0}
              pending={deferredQueryVariables !== queryVariables}
              viewParams={{
                ...queryParams,
                order,
                filter: filter ? JSON.stringify(filter) : null,
              }}
            />
            <SessionNodes
              order={order as (typeof availableSessionSorterValues)[number]}
              enableTierColumns
              utilizationScope={
                isSuperAdmin || !currentDomainId
                  ? null
                  : { domainId: currentDomainId }
              }
              onClickSessionName={(session) => {
                const newSearchParams = new URLSearchParams(location.search);
                newSearchParams.set('sessionDetail', session.entityId);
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
              loading={deferredQueryVariables !== queryVariables}
              rowSelection={{
                type: 'checkbox',
                preserveSelectedRowKeys: true,
                getCheckboxProps(record) {
                  return {
                    disabled: isNotRunningCategory(record.state),
                  };
                },
                onChange: (selectedRowKeys) => {
                  handleRowSelectionChange(
                    selectedRowKeys,
                    sessionNodes,
                    setSelectedSessionList,
                  );
                },
                selectedRowKeys: _.map(selectedSessionList, (i) => i.id),
              }}
              sessionsFrgmt={sessionNodes}
              pagination={{
                pageSize: tablePaginationOption.pageSize,
                current: tablePaginationOption.current,
                total: adminSessions?.totalCount ?? 0,
                onChange: (current, pageSize) => {
                  if (_.isNumber(current) && _.isNumber(pageSize)) {
                    setTablePaginationOption({ current, pageSize });
                  }
                },
              }}
              onChangeOrder={(nextOrder) => {
                setOrder(nextOrder);
              }}
              tableSettings={{
                columnOverrides: columnOverrides,
                defaultColumnOverrides,
                onColumnOverridesChange: setColumnOverrides,
              }}
              exportSettings={
                !_.isEmpty(supportedFields) &&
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
        }
      </BAIFlex>
      <TerminateSessionModal
        open={isOpenTerminateModal}
        sessionFrgmts={selectedSessionList}
        onRequestClose={(success, failedSessionIds) => {
          setOpenTerminateModal(false);
          if (success) {
            // Keep the sessions that failed selected so the next terminate
            // retries them.
            setSelectedSessionList(
              selectedSessionList.filter((session) =>
                failedSessionIds?.includes(session.entityId),
              ),
            );
          }
        }}
      />
    </BAIFlex>
  );
};

export default AdminComputeSessionList;
