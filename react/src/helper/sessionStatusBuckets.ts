/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionV2Status } from 'backend.ai-ui';

/** Sessions still occupying (or about to occupy) agent resources. */
const RUNNING_STATUSES: ReadonlyArray<SessionV2Status> = [
  'PENDING',
  'RESERVED',
  'SCHEDULED',
  'PREPARING',
  'PREPARED',
  'CREATING',
  'RUNNING',
  'DEPRIORITIZING',
  'PREEMPTED',
  'RESCHEDULING',
  'TERMINATING',
];

/** Sessions kept for history only. */
const FINISHED_STATUSES: ReadonlyArray<SessionV2Status> = [
  'TERMINATED',
  'CANCELLED',
];

export const sessionStatusCategoryValues = ['running', 'finished'] as const;
export type SessionStatusCategory =
  (typeof sessionStatusCategoryValues)[number];

/** The running / finished `SessionV2Status` buckets. */
export const SESSION_V2_STATUS_BUCKETS: Record<
  SessionStatusCategory,
  ReadonlyArray<SessionV2Status>
> = {
  running: RUNNING_STATUSES,
  finished: FINISHED_STATUSES,
};
