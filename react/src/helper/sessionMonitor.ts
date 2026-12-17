/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { V2GraphQLFilter } from 'backend.ai-ui';

type SessionMonitorFilter = V2GraphQLFilter;
type SlotQuantity = {
  readonly slotName: string;
  readonly quantity: string | number;
};

/** A user may own dozens of sessions: the watcher pages this many at most. */
export const SESSION_MONITOR_FETCH_LIMIT = 50;
/** Rows the popover shows; the rest collapse into an "N more" link. */
export const SESSION_MONITOR_VISIBLE_LIMIT = 5;
export const SESSION_MONITOR_POLL_INTERVAL_MS = 60_000;
/** Every unfinished session: the state part of the default condition. */
export const SESSION_MONITOR_DEFAULT_FILTER: SessionMonitorFilter = {
  state: { notIn: ['TERMINATED', 'CANCELLED'] },
};
/** Seconds left that raise an idle-termination alert, loosest first. */
export const IDLE_ALERT_THRESHOLDS_SEC = [30 * 60, 10 * 60] as const;
/** Sessions under this many seconds count toward the attention badge. */
export const ATTENTION_THRESHOLD_SEC = 30 * 60;
const ALERT_RECORD_TTL_MS = 24 * 60 * 60 * 1000;
export const SESSION_MONITOR_ALERT_STORAGE_KEY =
  'backendaiwebui.sessionMonitor.alerted';

export type NearestIdleCheck = {
  /** The checker type, e.g. `network_timeout`. */
  key: string;
  /** The checker name. */
  name: string;
  /** Seconds left at fetch time. */
  remaining: number;
};

export type SessionMonitorEntry = {
  id: string;
  name: string | null;
  /** The owner; idle alerts are raised for the viewer's own sessions only. */
  userId: string | null;
  status: string | null;
  createdAt: string | null;
  nearest: NearestIdleCheck | null;
  /** Epoch ms the nearest idle check expires at; null without a check. */
  deadline: number | null;
};

const STARTING_STATUSES = ['PENDING', 'RESERVED', 'PREPARING', 'CREATING'];
/** Server-side counts: the page is capped, the counts must not be. */
export const SESSION_MONITOR_RUNNING_FILTER: SessionMonitorFilter = {
  state: { equals: 'RUNNING' },
};
export const SESSION_MONITOR_STARTING_FILTER: SessionMonitorFilter = {
  state: { in: STARTING_STATUSES },
};

export const isStartingStatus = (status: string | null | undefined) =>
  !!status && STARTING_STATUSES.includes(status);

export const SESSION_MONITOR_ERROR_FILTER: SessionMonitorFilter = {
  result: { equals: 'FAILURE' },
};

/**
 * What the header chip shows besides the count. `starting` and `error` add
 * one count each; `resources` and `idle` fetch session rows.
 */
export type SessionMonitorChipItem =
  'starting' | 'error' | 'resources' | 'idle';
export const SESSION_MONITOR_CHIP_ITEMS: ReadonlyArray<SessionMonitorChipItem> =
  ['starting', 'error', 'resources', 'idle'];

/** ANDs the non-empty filters. */
export const joinSessionMonitorFilters = (
  parts: ReadonlyArray<SessionMonitorFilter | null | undefined>,
): SessionMonitorFilter => {
  const filters = parts.filter(
    (part): part is SessionMonitorFilter =>
      !!part && Object.keys(part).length > 0,
  );
  return filters.length === 1 ? filters[0] : { AND: filters };
};

/**
 * The stored condition is a filter in JSON. Anything else, a condition saved
 * in the earlier query-string form included, reads as the default.
 */
export const parseSessionMonitorCondition = (
  condition: string | null | undefined,
): SessionMonitorFilter => {
  if (!condition?.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(condition);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as SessionMonitorFilter;
    }
  } catch {
    // Falls through to the default.
  }
  return SESSION_MONITOR_DEFAULT_FILTER;
};

/**
 * Whether the stored condition can be used: empty (cleared) or a JSON object.
 * A condition saved in the earlier query-string form is unreadable, so it
 * counts as not stored.
 */
export const isReadableSessionMonitorCondition = (
  condition: string | null | undefined,
): boolean => {
  if (condition == null) return false;
  if (!condition.trim()) return true;
  try {
    const parsed: unknown = JSON.parse(condition);
    return !!parsed && typeof parsed === 'object' && !Array.isArray(parsed);
  } catch {
    return false;
  }
};

export const sessionMonitorOwnerFilter = (
  userId: string,
): SessionMonitorFilter => ({ userId: { equals: userId } });

/** The condition until the user edits it; admins start from their own. */
export const buildSessionMonitorDefaultCondition = ({
  userId,
  isDomainAdmin,
}: {
  userId: string;
  isDomainAdmin: boolean;
}) =>
  JSON.stringify(
    isDomainAdmin
      ? joinSessionMonitorFilters([
          sessionMonitorOwnerFilter(userId),
          SESSION_MONITOR_DEFAULT_FILTER,
        ])
      : SESSION_MONITOR_DEFAULT_FILTER,
  );

/** Whether the condition holds the viewer's own-sessions filter. */
export const isOwnerCondition = (condition: string, userId: string) =>
  condition.includes(
    JSON.stringify(sessionMonitorOwnerFilter(userId)).slice(1, -1),
  );

/** Sums slot lists slot by slot, as raw numbers. */
export const sumOccupiedSlots = (
  slotsList: ReadonlyArray<ReadonlyArray<SlotQuantity> | null | undefined>,
): Record<string, number> => {
  const total: Record<string, number> = {};
  for (const slots of slotsList) {
    for (const { slotName, quantity } of slots ?? []) {
      const n = typeof quantity === 'number' ? quantity : parseFloat(quantity);
      if (Number.isFinite(n)) total[slotName] = (total[slotName] ?? 0) + n;
    }
  }
  return total;
};

export const isRunningStatus = (status: string | null | undefined) =>
  status === 'RUNNING';

type IdleCheckSource = {
  expireAt?: string | null;
  idleChecker?: { name: string; type: string } | null;
};

/** The check that will end the session soonest. */
export const getNearestIdleCheck = (
  idleChecks: ReadonlyArray<IdleCheckSource> | null | undefined,
  fetchedAt: number,
): NearestIdleCheck | null => {
  let nearest: NearestIdleCheck | null = null;
  for (const check of idleChecks ?? []) {
    if (!check.expireAt || !check.idleChecker) continue;
    const remaining = Math.round(
      (Date.parse(check.expireAt) - fetchedAt) / 1000,
    );
    if (!Number.isFinite(remaining) || remaining < 0) continue;
    if (!nearest || remaining < nearest.remaining) {
      nearest = {
        key: check.idleChecker.type,
        name: check.idleChecker.name,
        remaining,
      };
    }
  }
  return nearest;
};

export const toSessionMonitorEntry = (
  node: {
    entityId: string;
    name?: string | null;
    user?: { entityId: string } | null;
    state?: string | null;
    createdAt?: string | null;
  },
  idleChecks: ReadonlyArray<IdleCheckSource> | null | undefined,
  fetchedAt: number,
): SessionMonitorEntry => {
  const nearest = getNearestIdleCheck(idleChecks, fetchedAt);
  return {
    id: node.entityId,
    name: node.name ?? null,
    userId: node.user?.entityId ?? null,
    status: node.state ?? null,
    createdAt: node.createdAt ?? null,
    nearest,
    deadline: nearest ? fetchedAt + nearest.remaining * 1000 : null,
  };
};

export type SessionMonitorSort = 'deadline' | 'newest' | 'name';
export const SESSION_MONITOR_ROW_OPTIONS = [3, 5, 10, 20] as const;

/** Default: soonest deadline first, then newest session first. */
export const rankSessions = (
  entries: ReadonlyArray<SessionMonitorEntry>,
  sort: SessionMonitorSort = 'deadline',
): SessionMonitorEntry[] =>
  [...entries].sort((a, b) => {
    if (sort === 'name') {
      return (a.name ?? '').localeCompare(b.name ?? '');
    }
    if (sort === 'deadline') {
      if (a.deadline !== null && b.deadline !== null) {
        if (a.deadline !== b.deadline) return a.deadline - b.deadline;
      } else if (a.deadline !== null) {
        return -1;
      } else if (b.deadline !== null) {
        return 1;
      }
    }
    return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
  });

export type SessionMonitorSummary = {
  fetchedAt: number;
  /** Server-side count of the watched sessions; not capped by the page. */
  total: number;
  attentionCount: number;
  nearest: SessionMonitorEntry | null;
  /** Summed used slots of the fetched page; null when not fetched. */
  allocated: Record<string, number> | null;
  /** Server-side counts; null when the chip does not show them. */
  starting: number | null;
  errors: number | null;
};

/**
 * `attentionCount` and `nearest` can only see the fetched page
 * (idle checks are not sortable server-side).
 */
export const summarizeSessions = (
  entries: ReadonlyArray<SessionMonitorEntry>,
  total: number,
  fetchedAt: number,
  allocated: Record<string, number> | null = null,
  counts: { starting?: number | null; errors?: number | null } = {},
): SessionMonitorSummary => {
  const ranked = rankSessions(entries);
  const nearest = ranked.find((entry) => entry.deadline !== null) ?? null;
  return {
    fetchedAt,
    total,
    allocated,
    starting: counts.starting ?? null,
    errors: counts.errors ?? null,
    attentionCount: entries.filter(
      (entry) =>
        entry.deadline !== null &&
        entry.deadline - fetchedAt <= ATTENTION_THRESHOLD_SEC * 1000,
    ).length,
    nearest,
  };
};

export type AlertedRecords = Record<string, number>;

export const alertRecordKey = (sessionId: string, thresholdSec: number) =>
  `${sessionId}:${thresholdSec}`;

export const readAlertedRecords = (
  storage: Pick<Storage, 'getItem'> | undefined,
  now: number,
): AlertedRecords => {
  try {
    const raw = storage?.getItem(SESSION_MONITOR_ALERT_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        ([, at]) => typeof at === 'number' && now - at < ALERT_RECORD_TTL_MS,
      ),
    ) as AlertedRecords;
  } catch {
    return {};
  }
};

export const writeAlertedRecords = (
  storage: Pick<Storage, 'setItem'> | undefined,
  records: AlertedRecords,
) => {
  try {
    storage?.setItem(
      SESSION_MONITOR_ALERT_STORAGE_KEY,
      JSON.stringify(records),
    );
  } catch {
    // Storage may be unavailable (private mode); alerts then repeat per load.
  }
};

export type DueAlert = {
  entry: SessionMonitorEntry;
  thresholdSec: number;
};

/**
 * One alert per session per pass, at the tightest threshold it has crossed;
 * every crossed threshold is recorded so a later pass does not re-raise the
 * looser one.
 */
export const pickDueAlerts = (
  entries: ReadonlyArray<SessionMonitorEntry>,
  alerted: AlertedRecords,
  now: number,
): { due: DueAlert[]; alerted: AlertedRecords } => {
  const next: AlertedRecords = { ...alerted };
  const due: DueAlert[] = [];
  for (const entry of entries) {
    if (entry.deadline === null || !isRunningStatus(entry.status)) continue;
    const remainingSec = (entry.deadline - now) / 1000;
    const crossed = IDLE_ALERT_THRESHOLDS_SEC.filter(
      (threshold) => remainingSec <= threshold,
    );
    if (crossed.length === 0) continue;
    const unseen = crossed.filter(
      (threshold) => !(alertRecordKey(entry.id, threshold) in next),
    );
    if (unseen.length === 0) continue;
    const tightest = Math.min(...unseen);
    due.push({ entry, thresholdSec: tightest });
    crossed.forEach((threshold) => {
      next[alertRecordKey(entry.id, threshold)] = now;
    });
  }
  return { due, alerted: next };
};
