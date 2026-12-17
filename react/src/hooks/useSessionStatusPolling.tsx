/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useStatusPolling } from 'backend.ai-ui';
import { graphql } from 'react-relay';

interface PolledSession {
  id: string;
  state: string;
  desiredState: string;
}

/** A row is in transition while its state moves or differs from its desired state. */
const isSessionInTransition = (session: PolledSession) => {
  if (session.desiredState === 'TERMINATED') {
    return session.state !== 'TERMINATED' && session.state !== 'CANCELLED';
  }
  if (session.desiredState === 'STOPPED') return session.state !== 'STOPPED';
  if (session.desiredState === 'RUNNING') return session.state !== 'RUNNING';
  return false;
};

const TRANSITION_STATES: ReadonlyArray<string> = [
  'PENDING',
  'RESERVED',
  'PREPARING',
  'CREATING',
  'STOPPING',
  'TERMINATING',
];

const noop = () => {};

/**
 * Polls the sessions in transition through `nodes(ids)`; the answer lands on
 * the list rows' records by `id`. The list itself is refreshed by the page's
 * fetch key button.
 */
export const useSessionStatusPolling = (
  sessions: ReadonlyArray<PolledSession>,
) => {
  useStatusPolling({
    nodesQuery: graphql`
      query useSessionStatusPollingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Session {
            id
            state
            desiredState
          }
        }
      }
    `,
    transitionIds: sessions
      .filter(
        (session) =>
          TRANSITION_STATES.includes(session.state) ||
          isSessionInTransition(session),
      )
      .map((session) => session.id),
    onStableTick: noop,
  });
};
