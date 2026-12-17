/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Session resource grid (FR-3570): the user session list's grid view.
 Sessions from `scopedSessions` are quantized into unit
 cells (resource or kernel mode) and rendered by <BAIResourceUnitGrid>;
 this wrapper owns the query, the controls, the semantic utilization
 colors, and the popover content.
 */
import { SessionResourceGridFragment$key } from '../__generated__/SessionResourceGridFragment.graphql';
import {
  ScopedSessionFilter,
  SessionFilter,
  SessionOrderBy,
  SessionResourceGridQuery,
  SessionScope,
} from '../__generated__/SessionResourceGridQuery.graphql';
import { formatDuration } from '../helper';
import {
  mergeKernelLiveStats,
  SessionLiveStats,
} from '../helper/mergeKernelLiveStats';
import {
  availableLiveStatMetrics,
  availableResourceOptions,
  isNotYetAllocatedSession,
  LIVE_SESSION_STATUSES,
  liveStatOfUtilization,
  MAX_UNITS_PER_SESSION,
  memKeyForSlot,
  parseResourceValue,
  SESSION_CAP,
  sessionGridLayoutValues,
  sessionGridMemUnitValues,
  sessionGridModeValues,
  sessionGridUnits,
  type SessionGridViewParams,
  sessionHasResource,
  sessionUtilizationPct,
  slotMapOfAllocation,
  SlotMap,
  utilizationFill,
  utilizationMetricNamesOf,
  UtilizationFills,
} from '../helper/sessionResourceGridData';
import { getSessionTypeLabel } from '../helper/sessionTypeLabel';
import {
  UTILIZATION_ERROR_PERCENT,
  UTILIZATION_WARNING_PERCENT,
} from '../helper/utilizationThresholds';
import { useResourceSlotsDetails } from '../hooks/backendai';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import {
  useSessionUtilization,
  type SessionUtilizationScope,
} from '../hooks/useSessionUtilization';
import './SessionResourceGrid.css';
import { Badge } from '@lablup/ui-common/Badge';
import { Banner } from '@lablup/ui-common/Banner';
import { Divider } from '@lablup/ui-common/Divider';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAIResourceUnitGrid,
  BAIUnitGridGroup,
  badgeVariantForStatus,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { Duration } from 'dayjs/plugin/duration';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

/** The placeholder of the agent id while the grid reads by scope. */
const NIL_UUID = '00000000-0000-0000-0000-000000000000';

/** Persisted palette overrides kept to the most recent N sessions. */
const MAX_HUE_OVERRIDES = 200;

// Utilization fills follow the app's semantic usage convention
// (utilizationThresholds.ts: ≥50% warning, ≥80% error) via theme tokens;
// intermediate steps deepen the WARNING hue. <BAIResourceUnitGrid> resolves
// these strings (incl. color-mix) against the live cascade for ink contrast.
const UTILIZATION_FILLS: UtilizationFills = {
  bins: [
    'var(--color-background-muted)',
    'color-mix(in srgb, var(--color-warning) 35%, transparent)',
    'color-mix(in srgb, var(--color-warning) 65%, transparent)',
    'var(--color-warning)',
    'var(--color-error)',
  ],
  noData: 'var(--color-skeleton)',
};

interface GridKernel {
  id: string;
  role: string;
  hostname: string;
  status: string;
  liveStat: SessionLiveStats;
}

interface GridSession {
  id: string;
  name: string;
  status: string;
  type: string;
  image: string;
  createdAt: string;
  startsAt: string | null;
  terminatedAt: string | null;
  clusterMode: string;
  clusterSize: number;
  scalingGroup: string;
  slots: SlotMap;
  notYetAllocated: boolean;
  liveStat: SessionLiveStats;
  kernels: Array<GridKernel>;
}

const formatBytes = (v: number): string =>
  v >= 2 ** 30
    ? `${(v / 2 ** 30).toFixed(1)} GiB`
    : v >= 2 ** 20
      ? `${(v / 2 ** 20).toFixed(1)} MiB`
      : `${(v / 2 ** 10).toFixed(0)} KiB`;

// "cr.backend.ai/multiarch/python:3.13-ubuntu24.04" → "python:3.13-ubuntu24.04"
const shortImage = (image: string): string => image.split('/').pop() ?? image;

// Same semantics as SessionReservation: elapsed runs from `starts_at`
// (fallback `created_at`, only once in the past) to `terminated_at` or now.
const elapsedRange = (
  session: Pick<GridSession, 'startsAt' | 'createdAt' | 'terminatedAt'>,
): { begin: dayjs.Dayjs; duration: Duration } | null => {
  const begin = dayjs(session.startsAt || session.createdAt);
  if (!begin.isValid() || !begin.isBefore()) return null;
  const end = session.terminatedAt ? dayjs(session.terminatedAt) : dayjs();
  return { begin, duration: dayjs.duration(end.diff(begin)) };
};

/** The metric scope of the grid's sessions; the agent drawer (admin) reads the cluster. */
const utilizationScopeOf = (
  scope: SessionScope | undefined,
): SessionUtilizationScope =>
  scope?.userIds?.[0]
    ? { userId: scope.userIds[0] }
    : scope?.projectIds?.[0]
      ? { projectId: scope.projectIds[0] }
      : scope?.domainIds?.[0]
        ? { domainId: scope.domainIds[0] }
        : null;

interface SessionResourceGridProps {
  /** The sessions the grid reads: the viewer's, a project's or a domain's. Omit with `agentId`. */
  scope?: SessionScope;
  /** Reads the sessions with a kernel on this agent instead of a scope. */
  agentId?: string;
  /** A condition on the sessions; with `agentId` it is a `SessionFilter`. */
  filter?: ScopedSessionFilter | SessionFilter | null;
  orderBy?: ReadonlyArray<SessionOrderBy>;
  fetchKey: string;
  onClickSession?: (sessionId: string) => void;
  /**
   * Controlled view settings. Omit (default) and the grid keeps them in URL
   * query-state and renders its own toolbar — today's behaviour for the session
   * list pages. Pass them and the host owns the values instead, which is what
   * lets a dashboard panel persist a saved view without writing URL keys that
   * every other grid instance on the page would share.
   */
  viewParams?: SessionGridViewParams;
  /** Controlled mode: omit to hide the toolbar (read-only), pass to keep it. */
  onChangeViewParams?: (next: SessionGridViewParams) => void;
}

const SessionResourceGrid = ({
  scope,
  agentId,
  filter,
  orderBy,
  fetchKey,
  onClickSession,
  viewParams,
  onChangeViewParams,
}: SessionResourceGridProps) => {
  'use memo';
  const { t } = useTranslation();
  // Human-friendly names/units for dynamic accelerator slot keys
  // (e.g. `cuda.shares` → "fGPU"), same source as the session list/detail.
  const { mergedResourceSlots } = useResourceSlotsDetails();
  // Subtyped slots (MIG: `cuda.device:1g.20gb-mig`) have no metadata entry
  // of their own — fall back to the base key so the label stays short
  // ("GPU"); the selector tooltip carries the subtype.
  const slotLabel = (slot: string): string =>
    slot === 'cpu'
      ? t('session.CPU')
      : slot === 'mem'
        ? t('session.launcher.Memory')
        : (mergedResourceSlots?.[slot]?.human_readable_name ??
          mergedResourceSlots?.[slot.split(':')[0]]?.human_readable_name ??
          slot);
  const slotUnit = (slot: string): string =>
    mergedResourceSlots?.[slot]?.display_unit ?? '';
  // Hover detail for accelerator selector items — the short labels collapse
  // across families (several read "GPU"), so the tooltip carries the full
  // description plus the slot subtype:
  // `cuda.device:1g.20gb-mig` → "CUDA-capable GPU (1g.20gb-mig)".
  const slotFullName = (slot: string): string => {
    const colonIdx = slot.indexOf(':');
    const base = colonIdx === -1 ? slot : slot.slice(0, colonIdx);
    const subtype = colonIdx === -1 ? undefined : slot.slice(colonIdx + 1);
    const name =
      mergedResourceSlots?.[slot]?.description ??
      mergedResourceSlots?.[base]?.description ??
      slotLabel(slot);
    return subtype ? `${name} (${subtype})` : name;
  };

  // Uncontrolled source of truth. `useQueryStates` only writes to the URL when
  // its setter is called, so leaving the hook mounted in controlled mode is
  // inert (and keeps hook order stable).
  const [urlGridParams, setUrlGridParams] = useQueryStates(
    {
      gridMode: parseAsStringLiteral(sessionGridModeValues).withDefault(
        'resource',
      ),
      // Plain strings: resource slot / metric keys are dynamic per cluster.
      gridResource: parseAsString.withDefault('cpu'),
      gridMetric: parseAsString.withDefault('cpu_util'),
      gridMemUnit: parseAsStringLiteral(sessionGridMemUnitValues).withDefault(
        '1',
      ),
      gridLayout: parseAsStringLiteral(sessionGridLayoutValues).withDefault(
        'serpentine',
      ),
    },
    { history: 'replace' },
  );

  const isControlled = viewParams !== undefined;
  const gridParams = viewParams ?? urlGridParams;
  // Every call site below passes a PARTIAL patch, so the controlled wrapper
  // must merge — replacing wholesale would reset the other four settings.
  const setGridParams: (patch: Partial<SessionGridViewParams>) => void =
    isControlled
      ? (patch) => onChangeViewParams?.({ ...gridParams, ...patch })
      : setUrlGridParams;
  // Toolbar shows when the grid owns its settings (pages) or when the host asked
  // to keep it editable (the dashboard's panel modal preview). A panel that only
  // passes `viewParams` renders a settings-free, read-only grid.
  const showControls = !isControlled || !!onChangeViewParams;

  const [hueOverrides, setHueOverrides] = useBAISettingUserState(
    'sessionResourceGridHueOverrides',
  );

  const queryData = useLazyLoadQuery<SessionResourceGridQuery>(
    graphql`
      query SessionResourceGridQuery(
        $scope: SessionScope!
        $hasScope: Boolean!
        $filter: ScopedSessionFilter
        $agentId: UUID!
        $hasAgent: Boolean!
        $agentFilter: SessionFilter
        $orderBy: [SessionOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        scopedSessions(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @include(if: $hasScope) @catch(to: RESULT) {
          totalCount
          items {
            ...SessionResourceGridFragment
          }
        }
        agent(id: $agentId) @include(if: $hasAgent) @catch(to: RESULT) {
          sessions(
            filter: $agentFilter
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          ) {
            totalCount
            items {
              ...SessionResourceGridFragment
            }
          }
        }
      }
    `,
    {
      scope: scope ?? {},
      hasScope: !!scope,
      filter: scope ? (filter as ScopedSessionFilter | null | undefined) : null,
      agentId: agentId ?? NIL_UUID,
      hasAgent: !!agentId,
      agentFilter: agentId
        ? (filter as SessionFilter | null | undefined)
        : null,
      orderBy: orderBy ?? [{ createdAt: 'DESC' }],
      limit: SESSION_CAP,
      offset: 0,
    },
    { fetchPolicy: 'network-only', fetchKey },
  );

  // Degrade a rejected query (e.g. a filter/order the server rejects) to a
  // banner instead of escalating to the app-shell boundary.
  const listResult = queryData.scopedSessions;
  const agentResult = queryData.agent;
  const page = listResult?.ok
    ? listResult.value
    : agentResult?.ok
      ? agentResult.value?.sessions
      : undefined;
  const totalCount = page?.totalCount ?? 0;
  const sessionRefs: SessionResourceGridFragment$key = page?.items ?? [];
  const sessionNodes = useFragment(
    graphql`
      fragment SessionResourceGridFragment on Session @relay(plural: true) {
        entityId
        name
        sessionType
        state
        createdAt
        startedAt
        terminatedAt
        clusterMode
        clusterSize
        resourceGroup {
          name
        }
        mainKernelGroup {
          imageName
        }
        resourceAllocation {
          requested {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
        # A session has fewer kernels and slots than the limit.
        kernels(limit: 64) {
          items {
            fieldId
            clusterRole
            clusterHostname
            state
          }
        }
      }
    `,
    sessionRefs,
  );
  const failed =
    (!!listResult && !listResult.ok) || (!!agentResult && !agentResult.ok);
  const baseSessions: GridSession[] = sessionNodes.map((item) => {
    const { slots } = slotMapOfAllocation(item.resourceAllocation);
    const kernels: GridKernel[] = item.kernels.items.map((kernel) => ({
      id: kernel.fieldId,
      role: kernel.clusterRole,
      hostname: kernel.clusterHostname,
      status: kernel.state,
      // The utilization reads per session, not per kernel.
      liveStat: {},
    }));
    return {
      id: item.entityId,
      name: item.name || t('session.resourceGrid.Unnamed'),
      status: item.state,
      type: item.sessionType,
      image: item.mainKernelGroup?.imageName ?? '',
      createdAt: item.createdAt,
      startsAt: item.startedAt ?? null,
      terminatedAt: item.terminatedAt ?? null,
      clusterMode: item.clusterMode,
      clusterSize: item.clusterSize,
      scalingGroup: item.resourceGroup?.name ?? '',
      slots,
      notYetAllocated: isNotYetAllocatedSession(item.state),
      liveStat: mergeKernelLiveStats(kernels.map((k) => k.liveStat)),
      kernels,
    };
  });
  const liveSessions = baseSessions.filter((session) =>
    LIVE_SESSION_STATUSES.includes(session.status),
  );
  const utilization = useSessionUtilization(
    utilizationScopeOf(scope),
    utilizationMetricNamesOf(liveSessions.map((session) => session.slots)),
    liveSessions.length > 0,
  );
  const sessions: GridSession[] = baseSessions.map((session) => ({
    ...session,
    liveStat: liveStatOfUtilization(session.slots, utilization[session.id]),
  }));

  if (failed) {
    return (
      <Banner
        role="alert"
        status="error"
        title={t('error.FailedToLoadTableData')}
      />
    );
  }

  const resourceOptions = availableResourceOptions(sessions);
  const metricOptions = availableLiveStatMetrics(sessions);
  const resource = resourceOptions.includes(gridParams.gridResource)
    ? gridParams.gridResource
    : 'cpu';
  const metric =
    metricOptions.length === 0 || metricOptions.includes(gridParams.gridMetric)
      ? gridParams.gridMetric
      : metricOptions[0];

  const warningBandStep =
    (UTILIZATION_ERROR_PERCENT - UTILIZATION_WARNING_PERCENT) / 3;
  const legendItems = [
    {
      color: UTILIZATION_FILLS.bins[0],
      label: t('session.resourceGrid.LessThanPercent', {
        value: UTILIZATION_WARNING_PERCENT,
      }),
    },
    ...[0, 1, 2].map((i) => ({
      color: UTILIZATION_FILLS.bins[1 + i],
      label: t('session.resourceGrid.RangePercent', {
        from: UTILIZATION_WARNING_PERCENT + i * warningBandStep,
        to: UTILIZATION_WARNING_PERCENT + (i + 1) * warningBandStep,
      }),
    })),
    {
      color: UTILIZATION_FILLS.bins[4],
      label: t('session.resourceGrid.AtLeastPercent', {
        value: UTILIZATION_ERROR_PERCENT,
      }),
    },
    {
      color: UTILIZATION_FILLS.noData,
      label: t('session.resourceGrid.NoData'),
    },
  ];

  // Resource mode surveys ONE resource: sessions holding none of it are
  // omitted (and counted into an info banner) instead of rendering as
  // misleading no-data placeholder cells.
  const shownSessions =
    gridParams.gridMode === 'resource'
      ? sessions.filter((s) => sessionHasResource(s.slots, resource))
      : sessions;
  const omittedCount = sessions.length - shownSessions.length;

  const groups: BAIUnitGridGroup[] = shownSessions.map((session) => ({
    key: session.id,
    label: session.name,
    units: sessionGridUnits(session, {
      mode: gridParams.gridMode,
      resource,
      metric,
      memUnitGiB: parseInt(gridParams.gridMemUnit),
      fills: UTILIZATION_FILLS,
    }),
    // Dashed plate = the allocation is not real yet (still requested).
    plateVariant: session.notYetAllocated ? ('dashed' as const) : undefined,
  }));
  const sessionByKey = new Map(sessions.map((s) => [s.id, s]));

  const renderPopoverBody = (session: GridSession) => {
    const elapsed = elapsedRange(session);
    const ioRead = parseFloat(session.liveStat.io_read?.current ?? '');
    const ioWrite = parseFloat(session.liveStat.io_write?.current ?? '');
    return (
      <>
        <BAIFlex gap={6} align="center">
          <Badge
            variant={badgeVariantForStatus('session', session.status)}
            label={session.status}
          />
          <Text size="sm" color="secondary">
            {`${getSessionTypeLabel(t, session.type)} · ${session.clusterMode} ×${session.clusterSize || Math.max(1, session.kernels.length)} · ${session.scalingGroup}`}
          </Text>
        </BAIFlex>
        <Text size="sm" color="secondary">
          {shortImage(session.image) || t('session.resourceGrid.UnknownImage')}
        </Text>
        {elapsed && (
          <Text size="sm" color="secondary">
            {t('session.resourceGrid.StartedElapsed', {
              startedAt: elapsed.begin.toDate().toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }),
              elapsed:
                formatDuration(elapsed.duration, t) || `0 ${t('time.Sec')}`,
            })}
          </Text>
        )}
        <Divider />
        {Object.entries(session.slots)
          .flatMap(([slot, raw]) => {
            const alloc =
              slot === 'cpu'
                ? parseFloat(raw) > 1
                  ? t('session.resourceGrid.NCores', { value: raw })
                  : t('session.resourceGrid.NCore', { value: raw })
                : slot === 'mem'
                  ? formatBytes(parseFloat(raw))
                  : `${raw} ${slotUnit(slot)}`.trim();
            const rows = [
              {
                key: slot,
                label:
                  `${slotLabel(slot)} · ${alloc}` +
                  (session.notYetAllocated
                    ? ` ${t('session.resourceGrid.Requested')}`
                    : ''),
                pct: sessionUtilizationPct(
                  session.status,
                  session.liveStat,
                  slot,
                ),
              },
            ];
            // Accelerators reporting a memory stat get a second row: device
            // memory (capacity from the merged live_stat) + its own bar.
            const memStat =
              slot !== 'cpu' && slot !== 'mem'
                ? session.liveStat[memKeyForSlot(slot)]
                : undefined;
            if (memStat) {
              const capacity = parseFloat(memStat.capacity ?? '');
              rows.push({
                key: `${slot}:mem`,
                label:
                  t('session.resourceGrid.SlotMemLabel', {
                    label: slotLabel(slot),
                  }) +
                  (Number.isFinite(capacity)
                    ? ` · ${formatBytes(capacity)}`
                    : ''),
                pct: sessionUtilizationPct(
                  session.status,
                  session.liveStat,
                  `${slot}:mem`,
                ),
              });
            }
            return rows;
          })
          .map((row) => (
            <BAIFlex key={row.key} direction="column" align="stretch" gap={2}>
              <BAIFlex justify="between" gap={12}>
                <Text size="sm" color="secondary">
                  {row.label}
                </Text>
                <Text size="sm">
                  {row.pct === null ? '–' : `${row.pct.toFixed(0)}%`}
                </Text>
              </BAIFlex>
              <div className="session-resource-grid-usage-track">
                <div
                  className="session-resource-grid-usage-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, row.pct ?? 0))}%`,
                    background: utilizationFill(row.pct, UTILIZATION_FILLS),
                  }}
                />
              </div>
            </BAIFlex>
          ))}
        {Number.isFinite(ioRead) || Number.isFinite(ioWrite) ? (
          <Text size="sm" color="secondary">
            {t('session.resourceGrid.IOReadWrite', {
              read: Number.isFinite(ioRead) ? formatBytes(ioRead) : '–',
              write: Number.isFinite(ioWrite) ? formatBytes(ioWrite) : '–',
            })}
          </Text>
        ) : (
          <Text size="sm" color="secondary">
            {t('session.resourceGrid.NoLiveData')}
          </Text>
        )}
      </>
    );
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {showControls && (
        <BAIFlex gap="sm" wrap="wrap" align="center">
          <BAISegmentedControl
            size="sm"
            aria-label={t('session.resourceGrid.GridMode')}
            value={gridParams.gridMode}
            onChange={(value) =>
              setGridParams({
                gridMode: value as (typeof sessionGridModeValues)[number],
              })
            }
          >
            <BAISegmentedControlItem
              value="resource"
              label={t('session.resourceGrid.Resource')}
            />
            <BAISegmentedControlItem
              value="kernel"
              label={t('session.resourceGrid.Kernel')}
            />
          </BAISegmentedControl>
          {gridParams.gridMode === 'resource' ? (
            <>
              <BAISegmentedControl
                size="sm"
                aria-label={t('session.resourceGrid.Resource')}
                value={resource}
                onChange={(value) => setGridParams({ gridResource: value })}
              >
                {resourceOptions.map((value) => {
                  const { slot, dimension } = parseResourceValue(value);
                  // Accelerators with a memory live_stat split into two
                  // entries: "<label> (util)" and "<label> (mem)".
                  const label =
                    dimension === 'mem'
                      ? t('session.resourceGrid.SlotMemLabel', {
                          label: slotLabel(slot),
                        })
                      : resourceOptions.includes(`${slot}:mem`)
                        ? t('session.resourceGrid.SlotUtilLabel', {
                            label: slotLabel(slot),
                          })
                        : slotLabel(slot);
                  if (slot === 'cpu' || slot === 'mem') {
                    return (
                      <BAISegmentedControlItem
                        key={value}
                        value={value}
                        label={label}
                      />
                    );
                  }
                  return (
                    <Tooltip key={value} content={slotFullName(slot)}>
                      <BAISegmentedControlItem value={value} label={label} />
                    </Tooltip>
                  );
                })}
              </BAISegmentedControl>
              {(resource === 'mem' ||
                parseResourceValue(resource).dimension === 'mem') && (
                <BAISegmentedControl
                  size="sm"
                  aria-label={t('session.resourceGrid.MemoryUnit')}
                  value={gridParams.gridMemUnit}
                  onChange={(value) =>
                    setGridParams({
                      gridMemUnit:
                        value as (typeof sessionGridMemUnitValues)[number],
                    })
                  }
                >
                  {sessionGridMemUnitValues.map((u) => (
                    <BAISegmentedControlItem
                      key={u}
                      value={u}
                      label={t('session.resourceGrid.NGiB', { value: u })}
                    />
                  ))}
                </BAISegmentedControl>
              )}
            </>
          ) : (
            <BAISelect
              showSearch={false}
              aria-label={t('session.resourceGrid.Metric')}
              size="small"
              style={{ width: 180 }}
              options={metricOptions.map((value) => ({ value, label: value }))}
              value={metric}
              placeholder={t('session.resourceGrid.NoLiveMetrics')}
              disabled={metricOptions.length === 0}
              disabledMessage={t(
                'session.resourceGrid.NoLiveMetricsForSessionsInView',
              )}
              onChange={(value) => setGridParams({ gridMetric: value ?? '' })}
            />
          )}
          <BAISegmentedControl
            size="sm"
            aria-label={t('session.resourceGrid.Layout')}
            value={gridParams.gridLayout}
            onChange={(value) =>
              setGridParams({
                gridLayout: value as (typeof sessionGridLayoutValues)[number],
              })
            }
          >
            <BAISegmentedControlItem
              value="serpentine"
              label={t('session.resourceGrid.Serpentine')}
            />
            <BAISegmentedControlItem
              value="wordwrap"
              label={t('session.resourceGrid.WordWrap')}
            />
          </BAISegmentedControl>
        </BAIFlex>
      )}
      {totalCount > SESSION_CAP && (
        <Banner
          role="status"
          status="info"
          title={t('session.resourceGrid.ShowingFirstNSessions', {
            count: SESSION_CAP,
            total: totalCount,
          })}
        />
      )}
      {omittedCount > 0 && (
        <Banner
          role="status"
          status="info"
          title={t('session.resourceGrid.OmittedNoResource', {
            count: omittedCount,
            label: slotLabel(parseResourceValue(resource).slot),
          })}
        />
      )}
      <BAIResourceUnitGrid
        aria-label={t('session.resourceGrid.ResourceGridOfNSessions', {
          count: shownSessions.length,
        })}
        groups={groups}
        layout={gridParams.gridLayout}
        maxUnitsPerGroup={MAX_UNITS_PER_SESSION}
        legendItems={legendItems}
        hueOverrides={hueOverrides}
        onHueOverrideChange={(key, paletteIdx) =>
          setHueOverrides((prev) => {
            // Bounded by size, NOT pruned to the current result — that is a
            // filtered, capped slice, and trimming to it deleted overrides
            // set under other filters/tabs. Insertion order ≈ recency.
            const next: Record<string, number> = { ...(prev ?? {}) };
            delete next[key];
            next[key] = paletteIdx;
            const keys = Object.keys(next);
            for (let i = 0; i < keys.length - MAX_HUE_OVERRIDES; i++) {
              delete next[keys[i]];
            }
            return next;
          })
        }
        renderGroupPopover={(group) => {
          const session = sessionByKey.get(group.key);
          return session ? renderPopoverBody(session) : null;
        }}
        // Undefined when there is no handler, so the grid does not paint a
        // clickable cursor on cells that do nothing (a read-only preview).
        onClickGroup={onClickSession ? (key) => onClickSession(key) : undefined}
        emptyFallback={
          // When everything was omitted for lacking the selected resource,
          // the omitted-count banner above already explains the empty grid.
          omittedCount > 0 ? null : (
            <Banner
              role="status"
              status="info"
              title={t('session.resourceGrid.NoSessionsMatchingFilter')}
            />
          )
        }
      />
    </BAIFlex>
  );
};

export default SessionResourceGrid;
