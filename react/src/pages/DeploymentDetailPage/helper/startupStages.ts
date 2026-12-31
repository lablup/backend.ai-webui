/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

export const STARTUP_STAGES = [
  'allocation',
  'image',
  'container',
  'healthCheck',
] as const;
export type StartupStage = (typeof STARTUP_STAGES)[number];
export type StartupStageState = 'done' | 'failed' | 'inProgress' | 'waiting';
type StartupStageStates = Record<StartupStage, StartupStageState>;

/** A session or route scheduling-history record, as GraphQL returns it. */
export interface StartupHistoryRecord {
  readonly fromStatus?: string | null;
  readonly toStatus?: string | null;
  readonly result: string;
  readonly message?: string | null;
  readonly errorCode?: string | null;
  readonly attempts: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface StartupDiagnosisInput {
  replicaStatus: string;
  /** `null` when the replica has no session. */
  sessionStatus: string | null;
  sessionHistory: ReadonlyArray<StartupHistoryRecord>;
  routeHistory: ReadonlyArray<StartupHistoryRecord>;
}

export interface StartupDiagnosis {
  outcome: 'failed' | 'starting' | 'running' | 'unknown';
  /** `null` when the records cannot place the replica on a stage. */
  stages: StartupStageStates | null;
  /** The newest retry or failure record since the replica last moved forward. */
  detail: StartupHistoryRecord | null;
}

// Session statuses by the stage a session in them is going through. PREEMPTED
// is left out: it can branch either way, so it places nothing.
const STAGE_INDEX_BY_SESSION_STATUS: Record<string, number> = {
  PENDING: 0,
  DEPRIORITIZING: 0,
  RESERVED: 0,
  RESCHEDULING: 0,
  SCHEDULED: 1,
  PREPARING: 1,
  PULLING: 1,
  PREPARED: 2,
  CREATING: 2,
  RUNNING: 3,
  RUNNING_DEGRADED: 3,
  RESTARTING: 3,
};
const ENDED_SESSION_STATUSES = [
  'TERMINATING',
  'TERMINATED',
  'CANCELLED',
  'ERROR',
];
const ENDED_REPLICA_STATUSES = ['TERMINATING', 'TERMINATED', 'FAILED_TO_START'];
const PROBLEM_RESULTS = ['FAILURE', 'NEED_RETRY', 'GIVE_UP', 'EXPIRED'];
const HEALTH_CHECK_INDEX = 3;

// Session history writes statuses in upper case, route history in lower case.
const normalize = (status?: string | null) => (status ?? '').toUpperCase();
const timeOf = (date: string) => new Date(date).getTime();

const newest = (
  records: ReadonlyArray<StartupHistoryRecord>,
  dateOf: (record: StartupHistoryRecord) => string,
) =>
  records.reduce<StartupHistoryRecord | null>(
    (found, record) =>
      !found || timeOf(dateOf(record)) > timeOf(dateOf(found)) ? record : found,
    null,
  );

const oldest = (records: ReadonlyArray<StartupHistoryRecord>) =>
  records.reduce<StartupHistoryRecord | null>(
    (found, record) =>
      !found || timeOf(record.createdAt) < timeOf(found.createdAt)
        ? record
        : found,
    null,
  );

const statesAt = (
  index: number,
  state: StartupStageState,
): StartupStageStates => {
  const stateOf = (i: number) =>
    i < index ? 'done' : i === index ? state : 'waiting';
  return {
    allocation: stateOf(0),
    image: stateOf(1),
    container: stateOf(2),
    healthCheck: stateOf(3),
  };
};

/**
 * Places the newest replica of a revision on the four startup stages, from its
 * replica and session statuses and their scheduling history only.
 */
export const diagnoseReplicaStartup = ({
  replicaStatus,
  sessionStatus,
  sessionHistory,
  routeHistory,
}: StartupDiagnosisInput): StartupDiagnosis => {
  const replica = normalize(replicaStatus);
  const replicaEnded = ENDED_REPLICA_STATUSES.includes(replica);

  // A retry from an earlier stage says nothing about the current one.
  const lastAdvance = newest(
    sessionHistory.filter(
      (record) =>
        normalize(record.result) === 'SUCCESS' &&
        STAGE_INDEX_BY_SESSION_STATUS[normalize(record.toStatus)] !== undefined,
    ),
    (record) => record.createdAt,
  );
  const detail = newest(
    [...sessionHistory, ...routeHistory].filter(
      (record) =>
        PROBLEM_RESULTS.includes(normalize(record.result)) &&
        (!lastAdvance ||
          timeOf(record.updatedAt) >= timeOf(lastAdvance.createdAt)),
    ),
    (record) => record.updatedAt,
  );

  // A replica that served and then ended did start: no startup stage failed.
  const hasServed = routeHistory.some(
    (record) =>
      normalize(record.toStatus) === 'RUNNING' &&
      normalize(record.result) === 'SUCCESS',
  );
  if (replicaEnded && hasServed) {
    return {
      outcome: 'unknown',
      stages: statesAt(STARTUP_STAGES.length, 'done'),
      detail,
    };
  }

  if (sessionStatus === null) {
    if (replica === 'PROVISIONING') {
      return { outcome: 'starting', stages: statesAt(0, 'inProgress'), detail };
    }
    // The replica gave up before a session existed to hold its resources.
    if (replica === 'FAILED_TO_START') {
      return { outcome: 'failed', stages: statesAt(0, 'failed'), detail };
    }
    return { outcome: 'unknown', stages: null, detail };
  }

  const session = normalize(sessionStatus);
  const liveIndex = STAGE_INDEX_BY_SESSION_STATUS[session];
  if (liveIndex !== undefined && liveIndex < HEALTH_CHECK_INDEX) {
    return replicaEnded
      ? { outcome: 'failed', stages: statesAt(liveIndex, 'failed'), detail }
      : {
          outcome: 'starting',
          stages: statesAt(liveIndex, 'inProgress'),
          detail,
        };
  }
  if (liveIndex === HEALTH_CHECK_INDEX) {
    if (replica === 'RUNNING') {
      return { outcome: 'running', stages: statesAt(4, 'done'), detail: null };
    }
    return replicaEnded
      ? {
          outcome: 'failed',
          stages: statesAt(HEALTH_CHECK_INDEX, 'failed'),
          detail,
        }
      : {
          outcome: 'starting',
          stages: statesAt(HEALTH_CHECK_INDEX, 'inProgress'),
          detail,
        };
  }
  if (!ENDED_SESSION_STATUSES.includes(session)) {
    return { outcome: 'unknown', stages: null, detail };
  }

  // The session ended: it stopped in the stage it was leaving. A session the
  // manager cancels without a record stopped where its last record put it.
  const sessionEnd = oldest(
    sessionHistory.filter((record) =>
      ENDED_SESSION_STATUSES.includes(normalize(record.toStatus)),
    ),
  );
  const lastPlaced = newest(
    sessionHistory.filter(
      (record) =>
        STAGE_INDEX_BY_SESSION_STATUS[normalize(record.toStatus)] !== undefined,
    ),
    (record) => record.createdAt,
  );
  const stoppedAt = sessionEnd
    ? STAGE_INDEX_BY_SESSION_STATUS[normalize(sessionEnd.fromStatus)]
    : STAGE_INDEX_BY_SESSION_STATUS[normalize(lastPlaced?.toStatus)];
  if (stoppedAt === undefined) {
    return { outcome: 'failed', stages: null, detail };
  }
  if (stoppedAt < HEALTH_CHECK_INDEX) {
    return { outcome: 'failed', stages: statesAt(stoppedAt, 'failed'), detail };
  }

  // The container ran. Whichever ended first failed: the replica giving up on
  // its health check, or the container exiting on its own.
  const replicaEnd = oldest(
    routeHistory.filter((record) =>
      ENDED_REPLICA_STATUSES.includes(normalize(record.toStatus)),
    ),
  );
  if (!sessionEnd) {
    return { outcome: 'failed', stages: null, detail };
  }
  if (
    replicaEnd &&
    timeOf(replicaEnd.createdAt) <= timeOf(sessionEnd.createdAt)
  ) {
    return {
      outcome: 'failed',
      stages: statesAt(HEALTH_CHECK_INDEX, 'failed'),
      detail,
    };
  }
  return { outcome: 'failed', stages: statesAt(2, 'failed'), detail };
};
