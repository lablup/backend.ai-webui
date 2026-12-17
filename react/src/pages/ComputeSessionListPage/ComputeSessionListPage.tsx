/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ComputeSessionListPageQuery,
  ComputeSessionListPageQuery$data,
  ScopedSessionFilter,
  SessionOrderBy,
  SessionState,
} from '../../__generated__/ComputeSessionListPageQuery.graphql';
import { App } from '../../app-shim';
import ActionItemContent from '../../components/ActionItemContent';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import BAITabs from '../../components/BAITabs';
import TerminateSessionModal from '../../components/ComputeSessionNodeItems/TerminateSessionModal';
import { getSessionFilterProperties } from '../../components/ComputeSessionNodeItems/sessionFilterProperties';
import SessionNodes, {
  availableSessionSorterValues,
} from '../../components/SessionNodes';
import { handleRowSelectionChange } from '../../helper';
import { SESSION_V2_STATUS_BUCKETS } from '../../helper/sessionStatusBuckets';
import { useWebUINavigate } from '../../hooks';
import { useCurrentUserInfo } from '../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCSVExport } from '../../hooks/useCSVExport';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useProjectPath } from '../../hooks/useRouteScope';
import { useSessionStatusPolling } from '../../hooks/useSessionStatusPolling';
import ConfigurableResourceCard from './components/ConfigurableResourceCard';
import WebMCPSessionListTools from './components/WebMCPSessionListTools';
import { Button } from '@lablup/ui-common/Button';
import { Grid, GridSpan } from '@lablup/ui-common/Grid';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAIAlertIconWithTooltip,
  BAICard,
  BAIFlex,
  BAILink,
  BAIGraphQLPropertyFilter,
  BAISelectionLabel,
  BAISessionsIcon,
  BAITabCountBadge,
  combineFilters,
  filterOutNullAndUndefined,
  useBAIBreakpoint,
  useBAILogger,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PowerOffIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import { Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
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
  ComputeSessionListPageQuery$data['mySessions']['items'][number]
>;

const CARD_MIN_HEIGHT = 200;

const toSessionType = (type: Exclude<TypeFilterType, 'all'>) =>
  type.toUpperCase() as 'INTERACTIVE' | 'BATCH' | 'INFERENCE' | 'SYSTEM';

const styles = stylex.create({
  // The title only renders on >=lg, where maxWidth was always 120.
  actionCardTitle: {
    maxWidth: 120,
  },
});

const ComputeSessionListPage = () => {
  'use memo';
  const currentProject = useCurrentProjectValue();

  const [currentUser] = useCurrentUserInfo();

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webUINavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const location = useLocation();
  const [selectedSessionList, setSelectedSessionList] = useState<
    Array<SessionNode>
  >([]);
  const [isOpenTerminateModal, setOpenTerminateModal] = useState(false);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ComputeSessionListPage',
  );

  // This page is strictly personal, so a non-superadmin exports through the
  // auth_required `my` route instead of the superadmin-only admin one.
  const { supportedFields, exportCSV } = useCSVExport('sessions', {
    scope: 'my',
  });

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

  // `mySessions` holds only the caller's sessions: even admins/monitors
  // (who hold read permission on all project sessions) see their own here.
  const projectFilter: ScopedSessionFilter = {
    projectId: { equals: currentProject.id },
  };
  const unfinishedFilter: ScopedSessionFilter = {
    state: {
      in: SESSION_V2_STATUS_BUCKETS.running as readonly SessionState[],
    },
  };
  const countFilter = () =>
    combineFilters<ScopedSessionFilter>([projectFilter, unfinishedFilter]);

  const queryVariables = {
    offset: pageVariables.offset,
    limit: pageVariables.limit,
    orderBy: pageVariables.orderBy,
    filter: combineFilters<ScopedSessionFilter>([
      projectFilter,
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
    userId: currentUser.uuid,
    countFilter: countFilter(),
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);

  const queryRef = useLazyLoadQuery<ComputeSessionListPageQuery>(
    graphql`
      query ComputeSessionListPageQuery(
        $limit: Int
        $offset: Int
        $filter: ScopedSessionFilter
        $orderBy: [SessionOrderBy!]
        $userId: UUID!
        $countFilter: ScopedSessionFilter
      ) {
        mySessions(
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
            ...SessionNodesFragment
            ...TerminateSessionModalFragment
            ...WebMCPSessionListToolsFragment
          }
        }
        counts: scopedSessionAggregates(
          scope: [{ userId: $userId }]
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

  const { mySessions, counts } = queryRef;
  const sessionNodes = filterOutNullAndUndefined(mySessions.items);
  useSessionStatusPolling(sessionNodes);
  const countEntry = counts[0];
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
  // ADR 0020 R3: the action card is unmounted below `lg`. The asymmetric split
  // is a 24-column Grid whose spans come from the same booleans (R2, not R1).
  const { lg, xl } = useBAIBreakpoint();

  return (
    <BAIFlex direction="column" align="stretch" gap={'md'}>
      <Grid columns={24} gap={4}>
        {lg && (
          <GridSpan columns={xl ? 4 : 8}>
            <BAICard
              style={{
                width: '100%',
                height: '100%',
              }}
            >
              <ActionItemContent
                title={
                  <Text xstyle={styles.actionCardTitle}>
                    {t('start.CreateASession')}
                  </Text>
                }
                buttonText={t('start.button.StartSession')}
                icon={<BAISessionsIcon />}
                type="simple"
                to={buildProjectPath('session/start')}
                style={{
                  height: '100%',
                }}
              />
            </BAICard>
          </GridSpan>
        )}

        <GridSpan columns={lg ? (xl ? 20 : 16) : 24}>
          <ErrorBoundary
            fallbackRender={() => {
              return (
                <BAICard
                  style={{
                    width: '100%',
                  }}
                  status="error"
                  extra={
                    <BAIAlertIconWithTooltip
                      title={t('error.UnexpectedError')}
                    />
                  }
                />
              );
            }}
          >
            <Suspense
              fallback={
                <BAICard
                  style={{
                    width: '100%',
                  }}
                  loading
                />
              }
            >
              <ConfigurableResourceCard
                style={{
                  width: '100%',
                  height: '100%',
                  minHeight: lg ? CARD_MIN_HEIGHT : undefined,
                }}
                fetchKey={queryOptions.fetchKey}
              />
            </Suspense>
          </ErrorBoundary>
        </GridSpan>
      </Grid>
      <BAICard
        variant="borderless"
        title={t('webui.menu.Sessions')}
        extra={
          <BAILink to={buildProjectPath('session/start')}>
            <Button variant="primary" label={t('start.button.StartSession')} />
          </BAILink>
        }
        styles={{
          header: {
            borderBottom: 'none',
          },
          body: {
            paddingTop: 0,
          },
        }}
      >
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
            (label, key) => ({
              key,
              label,
              endContent: (
                <BAITabCountBadge
                  count={sessionCounts[key as TypeFilterType]}
                  selected={queryParams.type === key}
                />
              ),
            }),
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
              <BAIGraphQLPropertyFilter<ScopedSessionFilter>
                filterProperties={getSessionFilterProperties(t).filter(
                  (property) => property.key !== 'userId',
                )}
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
                settingId="session-list"
                defaultAutoUpdateDelay={15_000}
                loading={
                  deferredQueryVariables !== queryVariables ||
                  queryOptions.fetchKey !== fetchKey
                }
                // showLastLoadTime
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
                columnOverrides={columnOverrides}
                page={tablePaginationOption.current}
                pageSize={tablePaginationOption.pageSize}
                total={mySessions.totalCount}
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
                utilizationScope={{ userId: currentUser.uuid ?? '' }}
                onClickSessionName={(session) => {
                  // Set sessionDetailDrawerFrgmt in location state via webUINavigate
                  // instead of directly setting sessionDetailId query param
                  // to avoid additional fetch in SessionDetailDrawer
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
                  // Preserve selected rows between pages, but clear when filter changes
                  preserveSelectedRowKeys: true,
                  getCheckboxProps(record) {
                    return {
                      disabled: isNotRunningCategory(record.state),
                    };
                  },
                  onChange: (selectedRowKeys) => {
                    // Using selectedRowKeys to retrieve selected rows since selectedRows lack nested fragment types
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
                  total: mySessions.totalCount,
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
                  onColumnOverridesChange: setColumnOverrides,
                }}
                exportSettings={
                  !_.isEmpty(supportedFields)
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
                          // This page is strictly personal (see currentUserFilter
                          // above), so the CSV export must be scoped to the current
                          // user too — otherwise an admin exports every user's
                          // sessions. Mirrors the table's user_id filter via the
                          // session export `user.email` filter (BA-6480).
                          if (currentUser.email) {
                            csvFilter.user = {
                              email: { equals: currentUser.email },
                            };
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
      </BAICard>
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

export default ComputeSessionListPage;
