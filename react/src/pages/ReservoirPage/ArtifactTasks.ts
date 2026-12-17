/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ArtifactTasksRegistryScanQuery } from '../../__generated__/ArtifactTasksRegistryScanQuery.graphql';
import type { ArtifactTasksRevisionQuery } from '../../__generated__/ArtifactTasksRevisionQuery.graphql';
import { fetchQuery, graphql } from 'react-relay';
import type { Environment } from 'relay-runtime';

/**
 * A v2 artifact request (import, scan) returns before the worker has run, and
 * there is no subscription. These helpers read the row again until the worker
 * is done, for a notification to show the end of the task.
 */
export const ARTIFACT_TASK_POLL_INTERVAL_MS = 2000;
const MAX_CONSECUTIVE_ERRORS = 3;

export type ArtifactTaskFailure = 'FAILED' | 'REJECTED' | 'CANCELED' | 'GONE';

export class ArtifactTaskError extends Error {
  reason: ArtifactTaskFailure;
  constructor(reason: ArtifactTaskFailure) {
    super(reason);
    this.name = 'ArtifactTaskError';
    this.reason = reason;
  }
}

type PollStep<T> = { done: true; value: T } | { done: false };

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const poll = async <T>(
  read: () => Promise<PollStep<T>>,
  intervalMs: number,
): Promise<T> => {
  let errors = 0;
  for (;;) {
    try {
      const step = await read();
      errors = 0;
      if (step.done) return step.value;
    } catch (error) {
      if (error instanceof ArtifactTaskError) throw error;
      errors += 1;
      if (errors >= MAX_CONSECUTIVE_ERRORS) throw error;
    }
    await sleep(intervalMs);
  }
};

export type ArtifactRevisionTaskResult = 'AVAILABLE' | 'NEEDS_APPROVAL';

/**
 * Resolves when the import of a revision ends: `AVAILABLE`, or
 * `NEEDS_APPROVAL` where an approval is left to do. Rejects with
 * `ArtifactTaskError` when it failed, was rejected, canceled or removed.
 * `revisionId` is the `fieldId` of the revision.
 */
export const waitForArtifactRevision = (
  environment: Environment,
  revisionId: string,
  intervalMs: number = ARTIFACT_TASK_POLL_INTERVAL_MS,
): Promise<ArtifactRevisionTaskResult> =>
  poll<ArtifactRevisionTaskResult>(async () => {
    const data = await fetchQuery<ArtifactTasksRevisionQuery>(
      environment,
      graphql`
        query ArtifactTasksRevisionQuery($id: UUID!) {
          artifactRevision(id: $id) {
            id
            state
            desiredState
            ...BAIArtifactStatusBadgeFragment
          }
        }
      `,
      { id: revisionId },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const revision = data?.artifactRevision;
    if (!revision) throw new ArtifactTaskError('GONE');
    switch (revision.state) {
      case 'AVAILABLE':
      case 'NEEDS_APPROVAL':
        return { done: true, value: revision.state };
      case 'FAILED':
        throw new ArtifactTaskError('FAILED');
      case 'REJECTED':
        throw new ArtifactTaskError('REJECTED');
      case 'CLEANING':
        throw new ArtifactTaskError('CANCELED');
      case 'SCANNED':
        // A revision that is not asked for an import any more was canceled.
        if (revision.desiredState !== 'AVAILABLE') {
          throw new ArtifactTaskError('CANCELED');
        }
        return { done: false };
      default:
        return { done: false };
    }
  }, intervalMs);

/**
 * Resolves when the scan ends with `SUCCEEDED`, and rejects with
 * `ArtifactTaskError` when it `FAILED` or is gone. `scanId` is the Relay `id`
 * of the scan.
 */
export const waitForArtifactRegistryScan = (
  environment: Environment,
  scanId: string,
  intervalMs: number = ARTIFACT_TASK_POLL_INTERVAL_MS,
): Promise<'SUCCEEDED'> =>
  poll<'SUCCEEDED'>(async () => {
    const data = await fetchQuery<ArtifactTasksRegistryScanQuery>(
      environment,
      graphql`
        query ArtifactTasksRegistryScanQuery($id: ID!) {
          node(id: $id) {
            ... on ArtifactRegistryScan {
              id
              state
            }
          }
        }
      `,
      { id: scanId },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const scan = data?.node;
    if (!scan || !('state' in scan)) throw new ArtifactTaskError('GONE');
    switch (scan.state) {
      case 'SUCCEEDED':
        return { done: true, value: 'SUCCEEDED' };
      case 'FAILED':
        throw new ArtifactTaskError('FAILED');
      default:
        return { done: false };
    }
  }, intervalMs);
