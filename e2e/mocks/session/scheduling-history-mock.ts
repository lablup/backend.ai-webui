/**
 * Mock response for SessionSchedulingHistoryModalQuery.
 *
 * Provides five state transition records covering the lifecycle:
 *   enqueue → schedule-sessions → check → promote → start
 */
export function schedulingHistoryMockResponse() {
  const baseDateMs = new Date('2025-06-01T10:00:00Z').getTime();

  const phases = [
    { phase: 'enqueue', fromState: null, toState: 'PENDING' },
    { phase: 'schedule-sessions', fromState: 'PENDING', toState: 'RESERVED' },
    { phase: 'check', fromState: 'RESERVED', toState: 'PREPARING' },
    { phase: 'promote', fromState: 'PREPARING', toState: 'RUNNING' },
    { phase: 'start', fromState: 'RUNNING', toState: 'RUNNING' },
  ];
  const items = phases.map(({ phase, fromState, toState }, index) => ({
    __typename: 'TransitionHistory' as const,
    id: btoa(`TransitionHistory:mock-history-00${index + 1}`),
    category: 'STATE',
    phase,
    fromState,
    toState,
    result: 'SUCCESS',
    errorCode: null,
    message: null,
    attempts: 1,
    createdAt: new Date(baseDateMs + index * 60_000).toISOString(),
    updatedAt: new Date(baseDateMs + index * 60_000 + 1000).toISOString(),
    actor: { __typename: 'TransitionHistorySystemActor', type: 'SYSTEM' },
  }));

  return {
    scopedTransitionHistories: {
      __typename: 'TransitionHistoryPage',
      totalCount: items.length,
      items,
    },
  };
}
