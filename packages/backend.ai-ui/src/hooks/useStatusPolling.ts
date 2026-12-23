import { useEventNotStable } from './useEventNotStable';
import { useInterval } from './useIntervalValue';
import { useEffect, useRef } from 'react';
import { fetchQuery, useRelayEnvironment } from 'react-relay';
import type { GraphQLTaggedNode, OperationType } from 'relay-runtime';

/** The list refetch period while every row is stable. */
export const STABLE_POLL_INTERVAL_MS = 30_000;
/** The `nodes(ids)` period while a row is in transition. */
export const TRANSITION_POLL_INTERVAL_MS = 2_000;
/** `nodes(ids)` takes at most this many ids. */
export const NODES_PER_REQUEST = 100;

export interface NodesPollQuery extends OperationType {
  readonly variables: { readonly ids: ReadonlyArray<string> };
  readonly response: { readonly nodes: ReadonlyArray<unknown> };
}

export interface UseStatusPollingOptions {
  /**
   * `query ($ids: [ID!]!) { nodes(ids: $ids) { ...<Entity>StateFragment } }`.
   * The answer lands on the rows' records by `id`, so the list is not refetched.
   */
  nodesQuery: GraphQLTaggedNode;
  /** Relay ids of the rows whose `desiredState` is set or whose `state` is a transition. */
  transitionIds: ReadonlyArray<string>;
  /** Refetches the list, every `stableIntervalMs`. */
  onStableTick: () => void;
  /** Called with the ids `nodes` answered `null` for (purged, or no longer readable). */
  onVanished?: (ids: ReadonlyArray<string>) => void;
  stableIntervalMs?: number;
  transitionIntervalMs?: number;
}

/**
 * Polls entity state the v2 API way (ADR 0055): the list every 30 s, the rows
 * in transition through `nodes(ids)` every 2 s, and nothing while the tab is
 * hidden. A tick is skipped while the previous `nodes` request is in flight.
 */
export function useStatusPolling({
  nodesQuery,
  transitionIds,
  onStableTick,
  onVanished,
  stableIntervalMs = STABLE_POLL_INTERVAL_MS,
  transitionIntervalMs = TRANSITION_POLL_INTERVAL_MS,
}: UseStatusPollingOptions) {
  const environment = useRelayEnvironment();
  const inFlightRef = useRef(false);

  useInterval(onStableTick, stableIntervalMs);

  // An answer can arrive after the list moved on: it goes to the callback of the
  // latest render, and to none once the list is gone.
  const notifyVanished = useEventNotStable((ids: ReadonlyArray<string>) =>
    onVanished?.(ids),
  );
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const pollTransitions = async () => {
    if (inFlightRef.current || transitionIds.length === 0) return;
    inFlightRef.current = true;
    try {
      const chunks: Array<ReadonlyArray<string>> = [];
      for (let i = 0; i < transitionIds.length; i += NODES_PER_REQUEST) {
        chunks.push(transitionIds.slice(i, i + NODES_PER_REQUEST));
      }
      const answers = await Promise.all(
        chunks.map((ids) =>
          fetchQuery<NodesPollQuery>(
            environment,
            nodesQuery,
            { ids },
            { fetchPolicy: 'network-only' },
          ).toPromise(),
        ),
      );
      const vanished = chunks.flatMap((ids, chunk) =>
        ids.filter((_id, index) => answers[chunk]?.nodes[index] == null),
      );
      if (vanished.length > 0 && isMountedRef.current) {
        notifyVanished(vanished);
      }
    } catch {
      // The next tick asks again; the list query owns error display.
    } finally {
      inFlightRef.current = false;
    }
  };

  useInterval(
    () => {
      void pollTransitions();
    },
    transitionIds.length > 0 ? transitionIntervalMs : null,
  );
}
