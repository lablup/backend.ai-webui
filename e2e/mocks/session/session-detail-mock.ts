/**
 * Mock response for SessionDetailContentQuery: the same session the list mock
 * serves, read through `session(id:)`.
 */
import { createMockSessionNode } from './session-list-mock';

export function sessionDetailMockResponse(_variables: Record<string, any>) {
  return { internalLoadedSession: createMockSessionNode() };
}
