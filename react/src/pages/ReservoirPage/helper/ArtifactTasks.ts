/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ArtifactTasksNodesQuery } from '../../../__generated__/ArtifactTasksNodesQuery.graphql';
import { fetchQuery, graphql } from 'react-relay';
import type { Environment } from 'relay-runtime';

/**
 * A v2 artifact request (import, scan) returns before the worker has run, and
 * there is no subscription. The rows a notification waits for are collected in
 * one poller per environment, which reads them together through `nodes(ids)`
 * (at most `NODES_PER_REQUEST` ids a request) and pauses while the tab is hidden.
 */
export const ARTIFACT_TASK_POLL_INTERVAL_MS = 2000;
const NODES_PER_REQUEST = 100;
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

type PolledNode = {
  readonly id?: string;
  readonly revisionState?: string;
  readonly desiredState?: string | null;
  readonly scanState?: string;
} | null;

type PollStep<T> = { done: true; value: T } | { done: false };

interface PendingTask {
  check: (node: PolledNode) => PollStep<unknown>;
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}

const nodesQuery = graphql`
  query ArtifactTasksNodesQuery($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on ArtifactRevision {
        id
        revisionState: state
        desiredState
      }
      ... on ArtifactRegistryScan {
        id
        scanState: state
      }
    }
  }
`;

class ArtifactTaskPoller {
  private tasks = new Map<string, PendingTask[]>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private inFlight = false;
  private errors = 0;

  constructor(
    private environment: Environment,
    private intervalMs: number,
  ) {}

  add<T>(id: string, check: (node: PolledNode) => PollStep<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const task: PendingTask = {
        check,
        resolve: resolve as (value: unknown) => void,
        reject,
      };
      this.tasks.set(id, [...(this.tasks.get(id) ?? []), task]);
      this.schedule();
    });
  }

  private schedule() {
    if (this.timer !== null || this.tasks.size === 0) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.tick().finally(() => this.schedule());
    }, this.intervalMs);
  }

  private async tick() {
    if (this.inFlight || this.tasks.size === 0) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    this.inFlight = true;
    try {
      const ids = Array.from(this.tasks.keys());
      const chunks: string[][] = [];
      for (let i = 0; i < ids.length; i += NODES_PER_REQUEST) {
        chunks.push(ids.slice(i, i + NODES_PER_REQUEST));
      }
      const answers = await Promise.all(
        chunks.map((chunk) =>
          fetchQuery<ArtifactTasksNodesQuery>(
            this.environment,
            nodesQuery,
            { ids: chunk },
            { fetchPolicy: 'network-only' },
          ).toPromise(),
        ),
      );
      this.errors = 0;
      const answered = new Map<string, PolledNode>();
      answers.forEach((answer, index) => {
        const nodes = answer?.nodes ?? [];
        chunks[index].forEach((id, position) => {
          answered.set(id, (nodes[position] as PolledNode) ?? null);
        });
      });
      answered.forEach((node, id) => this.settle(id, node));
    } catch (error) {
      this.errors += 1;
      if (this.errors >= MAX_CONSECUTIVE_ERRORS) {
        this.errors = 0;
        const failed = Array.from(this.tasks.values()).flat();
        this.tasks.clear();
        failed.forEach((task) => task.reject(error));
      }
    } finally {
      this.inFlight = false;
    }
  }

  private settle(id: string, node: PolledNode) {
    const waiting = this.tasks.get(id) ?? [];
    const rest: PendingTask[] = [];
    waiting.forEach((task) => {
      try {
        const step = task.check(node);
        if (step.done) task.resolve(step.value);
        else rest.push(task);
      } catch (error) {
        task.reject(error);
      }
    });
    if (rest.length > 0) this.tasks.set(id, rest);
    else this.tasks.delete(id);
  }
}

const pollers = new WeakMap<Environment, ArtifactTaskPoller>();

/** The poller of an environment keeps the interval of the call that created it. */
const getPoller = (environment: Environment, intervalMs: number) => {
  let poller = pollers.get(environment);
  if (!poller) {
    poller = new ArtifactTaskPoller(environment, intervalMs);
    pollers.set(environment, poller);
  }
  return poller;
};

export type ArtifactRevisionTaskResult = 'AVAILABLE' | 'NEEDS_APPROVAL';

/**
 * Resolves when the import of a revision ends: `AVAILABLE`, or
 * `NEEDS_APPROVAL` where an approval is left to do. Rejects with
 * `ArtifactTaskError` when it failed, was rejected, canceled or removed.
 * `revisionId` is the Relay `id` of the revision.
 */
export const waitForArtifactRevision = (
  environment: Environment,
  revisionId: string,
  intervalMs: number = ARTIFACT_TASK_POLL_INTERVAL_MS,
): Promise<ArtifactRevisionTaskResult> =>
  getPoller(environment, intervalMs).add<ArtifactRevisionTaskResult>(
    revisionId,
    (node) => {
      if (!node || !node.revisionState) throw new ArtifactTaskError('GONE');
      switch (node.revisionState) {
        case 'AVAILABLE':
        case 'NEEDS_APPROVAL':
          return { done: true, value: node.revisionState };
        case 'FAILED':
          throw new ArtifactTaskError('FAILED');
        case 'REJECTED':
          throw new ArtifactTaskError('REJECTED');
        case 'CLEANING':
          throw new ArtifactTaskError('CANCELED');
        case 'SCANNED':
          // A revision that is not asked for an import any more was canceled.
          if (node.desiredState !== 'AVAILABLE') {
            throw new ArtifactTaskError('CANCELED');
          }
          return { done: false };
        default:
          return { done: false };
      }
    },
  );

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
  getPoller(environment, intervalMs).add<'SUCCEEDED'>(scanId, (node) => {
    if (!node || !node.scanState) throw new ArtifactTaskError('GONE');
    switch (node.scanState) {
      case 'SUCCEEDED':
        return { done: true, value: 'SUCCEEDED' };
      case 'FAILED':
        throw new ArtifactTaskError('FAILED');
      default:
        return { done: false };
    }
  });
