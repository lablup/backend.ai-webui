/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  diagnoseReplicaStartup,
  type StartupDiagnosis,
  type StartupDiagnosisInput,
  type StartupHistoryRecord,
} from './startupStages';

const at = (minute: number) =>
  new Date(Date.UTC(2026, 11, 1, 0, minute)).toISOString();

const record = (
  minute: number,
  fromStatus: string | null,
  toStatus: string | null,
  result = 'SUCCESS',
  extra: Partial<StartupHistoryRecord> = {},
): StartupHistoryRecord => ({
  fromStatus,
  toStatus,
  result,
  message: `${fromStatus} -> ${toStatus}`,
  errorCode: null,
  attempts: 1,
  createdAt: at(minute),
  updatedAt: at(minute),
  ...extra,
});

const scheduled = record(1, 'PENDING', 'SCHEDULED');
const preparing = record(2, 'SCHEDULED', 'PREPARING');
const prepared = record(3, 'PREPARING', 'PREPARED');
const creating = record(4, 'PREPARED', 'CREATING');
const running = record(5, 'CREATING', 'RUNNING');
const startedSession = [scheduled, preparing, prepared, creating, running];

const noResources = record(0, 'PENDING', 'PENDING', 'NEED_RETRY', {
  message: 'No resources available',
  errorCode: 'insufficient-resources',
  attempts: 12,
  updatedAt: at(3),
});

const cases: Array<{
  name: string;
  input: StartupDiagnosisInput;
  expected: StartupDiagnosis;
}> = [
  {
    name: 'replica still provisioning without a session',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: null,
      sessionHistory: [],
      routeHistory: [],
    },
    expected: {
      outcome: 'starting',
      stages: {
        allocation: 'inProgress',
        image: 'waiting',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: null,
    },
  },
  {
    name: 'replica that failed before a session existed',
    input: {
      replicaStatus: 'FAILED_TO_START',
      sessionStatus: null,
      sessionHistory: [],
      routeHistory: [
        record(1, 'provisioning', 'failed_to_start', 'FAILURE', {
          message: 'Failed to provision',
        }),
      ],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'failed',
        image: 'waiting',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: expect.objectContaining({ message: 'Failed to provision' }),
    },
  },
  {
    name: 'terminated replica without a session places nothing',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: null,
      sessionHistory: [],
      routeHistory: [],
    },
    expected: { outcome: 'unknown', stages: null, detail: null },
  },
  {
    name: 'pending session retrying for resources',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: 'PENDING',
      sessionHistory: [noResources],
      routeHistory: [],
    },
    expected: {
      outcome: 'starting',
      stages: {
        allocation: 'inProgress',
        image: 'waiting',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: noResources,
    },
  },
  {
    name: 'a retry from an earlier stage is not the detail',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: 'PREPARING',
      sessionHistory: [
        { ...noResources, updatedAt: at(0) },
        scheduled,
        preparing,
      ],
      routeHistory: [],
    },
    expected: {
      outcome: 'starting',
      stages: {
        allocation: 'done',
        image: 'inProgress',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: null,
    },
  },
  {
    name: 'session creating its container',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: 'CREATING',
      sessionHistory: [scheduled, preparing, prepared, creating],
      routeHistory: [],
    },
    expected: {
      outcome: 'starting',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'inProgress',
        healthCheck: 'waiting',
      },
      detail: null,
    },
  },
  {
    name: 'running session waiting for its health check',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: 'RUNNING',
      sessionHistory: startedSession,
      routeHistory: [],
    },
    expected: {
      outcome: 'starting',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'done',
        healthCheck: 'inProgress',
      },
      detail: null,
    },
  },
  {
    name: 'running replica has passed every stage',
    input: {
      replicaStatus: 'RUNNING',
      sessionStatus: 'RUNNING',
      sessionHistory: startedSession,
      routeHistory: [],
    },
    expected: {
      outcome: 'running',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'done',
        healthCheck: 'done',
      },
      detail: null,
    },
  },
  {
    name: 'replica gave up on the health check while the session runs',
    input: {
      replicaStatus: 'TERMINATING',
      sessionStatus: 'RUNNING',
      sessionHistory: startedSession,
      routeHistory: [
        record(9, 'provisioning', 'terminating', 'FAILURE', {
          message: 'Route warming-up timed out waiting for healthy probe',
        }),
      ],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'done',
        healthCheck: 'failed',
      },
      detail: expect.objectContaining({
        message: 'Route warming-up timed out waiting for healthy probe',
      }),
    },
  },
  {
    name: 'replica gave up while its session still waited for resources',
    input: {
      replicaStatus: 'TERMINATING',
      sessionStatus: 'PENDING',
      sessionHistory: [noResources],
      routeHistory: [],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'failed',
        image: 'waiting',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: noResources,
    },
  },
  {
    name: 'image preparation that ended the session',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: [
        scheduled,
        preparing,
        record(6, 'PREPARING', 'TERMINATING', 'SUCCESS'),
        record(7, 'TERMINATING', 'TERMINATED', 'SUCCESS'),
      ],
      routeHistory: [],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'done',
        image: 'failed',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: null,
    },
  },
  {
    name: 'cancelled session without a closing record stops at its last stage',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'CANCELLED',
      sessionHistory: [scheduled, preparing],
      routeHistory: [],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'done',
        image: 'failed',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: null,
    },
  },
  {
    name: 'scheduling that gave up',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'CANCELLED',
      sessionHistory: [
        noResources,
        record(8, 'PENDING', 'CANCELLED', 'GIVE_UP', {
          message: 'Scheduling timed out',
        }),
      ],
      routeHistory: [],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'failed',
        image: 'waiting',
        container: 'waiting',
        healthCheck: 'waiting',
      },
      detail: expect.objectContaining({ message: 'Scheduling timed out' }),
    },
  },
  {
    name: 'container that exited before the health check gave up',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: [
        ...startedSession,
        record(7, 'RUNNING', 'TERMINATING'),
        record(8, 'TERMINATING', 'TERMINATED'),
      ],
      routeHistory: [
        record(9, 'provisioning', 'terminating', 'FAILURE', {
          message: 'Session terminated',
        }),
      ],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'failed',
        healthCheck: 'waiting',
      },
      detail: expect.objectContaining({ message: 'Session terminated' }),
    },
  },
  {
    name: 'health check that gave up before the session ended',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: [
        ...startedSession,
        record(10, 'RUNNING', 'TERMINATING'),
        record(11, 'TERMINATING', 'TERMINATED'),
      ],
      routeHistory: [
        record(9, 'provisioning', 'terminating', 'FAILURE', {
          message: 'Route health check failed',
        }),
      ],
    },
    expected: {
      outcome: 'failed',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'done',
        healthCheck: 'failed',
      },
      detail: expect.objectContaining({
        message: 'Route health check failed',
      }),
    },
  },
  {
    name: 'replica that served before it ended did not fail to start',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: [
        ...startedSession,
        record(60, 'RUNNING', 'TERMINATING'),
        record(61, 'TERMINATING', 'TERMINATED'),
      ],
      routeHistory: [
        record(6, 'provisioning', 'running'),
        record(59, 'running', 'terminating'),
      ],
    },
    expected: {
      outcome: 'unknown',
      stages: {
        allocation: 'done',
        image: 'done',
        container: 'done',
        healthCheck: 'done',
      },
      detail: null,
    },
  },
  {
    name: 'ran but recorded no end leaves the stage unplaced',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: startedSession,
      routeHistory: [record(9, 'provisioning', 'terminating', 'FAILURE')],
    },
    expected: {
      outcome: 'failed',
      stages: null,
      detail: expect.objectContaining({ result: 'FAILURE' }),
    },
  },
  {
    name: 'ended session without any history places nothing',
    input: {
      replicaStatus: 'TERMINATED',
      sessionStatus: 'TERMINATED',
      sessionHistory: [],
      routeHistory: [],
    },
    expected: { outcome: 'failed', stages: null, detail: null },
  },
  {
    name: 'preempted session places nothing',
    input: {
      replicaStatus: 'PROVISIONING',
      sessionStatus: 'PREEMPTED',
      sessionHistory: startedSession,
      routeHistory: [],
    },
    expected: { outcome: 'unknown', stages: null, detail: null },
  },
];

describe('diagnoseReplicaStartup', () => {
  it.each(cases)('$name', ({ input, expected }) => {
    expect(diagnoseReplicaStartup(input)).toEqual(expected);
  });

  it('keeps the newest retry record when several are recorded', () => {
    const older = record(1, 'PENDING', 'PENDING', 'NEED_RETRY', {
      updatedAt: at(2),
    });
    const newer = record(1, 'PENDING', 'PENDING', 'NEED_RETRY', {
      errorCode: 'quota-exceeded',
      updatedAt: at(4),
    });
    expect(
      diagnoseReplicaStartup({
        replicaStatus: 'PROVISIONING',
        sessionStatus: 'PENDING',
        sessionHistory: [older, newer],
        routeHistory: [],
      }).detail,
    ).toBe(newer);
  });
});
