/**
 * Mock response for ComputeSessionListPageQuery.
 *
 * By default returns a single RUNNING interactive session with every field the
 * Relay operation selects (the fragment spreads resolved to their leaf
 * fields); pass `createMockSessionNode(overrides)` nodes to vary it.
 */

const MOCK_SESSION_UUID = '11111111-1111-4111-8111-000000000001';
const MOCK_KERNEL_UUID = '22222222-2222-4222-8222-000000000001';
const MOCK_AGENT_UUID = '33333333-3333-4333-8333-000000000001';
const MOCK_PROJECT_UUID = '44444444-4444-4444-8444-000000000001';
const MOCK_USER_UUID = '55555555-5555-4555-8555-000000000001';
const MOCK_IMAGE_UUID = '66666666-6666-4666-8666-000000000001';

export const globalIdOf = (type: string, uuid: string) =>
  btoa(`${type}:${uuid}`);

export function createMockKernel(
  overrides: Record<string, unknown> = {},
  index = 0,
) {
  const uuid = `${MOCK_KERNEL_UUID.slice(0, -2)}${String(index + 1).padStart(2, '0')}`;
  return {
    __typename: 'Kernel',
    id: globalIdOf('Kernel', uuid),
    fieldId: uuid,
    clusterHostname: index === 0 ? 'main' : `sub${index}`,
    clusterIdx: index,
    clusterRole: index === 0 ? 'main' : 'sub',
    state: 'RUNNING',
    containerId: 'mock-container-001',
    agent: {
      __typename: 'Agent',
      id: globalIdOf('Agent', MOCK_AGENT_UUID),
      entityId: MOCK_AGENT_UUID,
      name: 'mock-agent-001',
    },
    ...overrides,
  };
}

export function createMockSessionNode(overrides: Record<string, unknown> = {}) {
  return {
    __typename: 'Session',
    id: globalIdOf('Session', MOCK_SESSION_UUID),
    entityId: MOCK_SESSION_UUID,
    name: 'mock-session-for-scheduling-history',
    state: 'RUNNING',
    desiredState: 'RUNNING',
    result: 'UNDEFINED',
    sessionType: 'INTERACTIVE',
    tag: null,
    tier: 0,
    priority: 0,
    clusterMode: 'SINGLE_NODE',
    clusterSize: 1,
    createdAt: '2025-06-01T10:00:00+00:00',
    startedAt: '2025-06-01T10:00:30+00:00',
    terminatedAt: null,
    resourceAllocation: {
      __typename: 'ResourceAllocation',
      requested: [
        { __typename: 'ResourceSlotQuantity', slotName: 'cpu', quantity: '1' },
        {
          __typename: 'ResourceSlotQuantity',
          slotName: 'mem',
          quantity: '1073741824',
        },
      ],
      used: [
        { __typename: 'ResourceSlotQuantity', slotName: 'cpu', quantity: '1' },
        {
          __typename: 'ResourceSlotQuantity',
          slotName: 'mem',
          quantity: '1073741824',
        },
      ],
    },
    mainKernelGroup: {
      __typename: 'KernelGroup',
      id: globalIdOf('KernelGroup', MOCK_KERNEL_UUID),
      imageName: 'cr.backend.ai/stable/python:3.11-ubuntu22.04',
      startupCommand: null,
      image: {
        __typename: 'Image',
        id: globalIdOf('Image', MOCK_IMAGE_UUID),
        name: 'cr.backend.ai/stable/python:3.11-ubuntu22.04',
        tag: '3.11-ubuntu22.04',
        architecture: 'x86_64',
        labels: [
          {
            __typename: 'ImageLabel',
            key: 'ai.backend.runtime-type',
            value: 'python',
          },
        ],
      },
      vfolderMounts: { __typename: 'VFolderMountPage', items: [] },
    },
    domain: {
      __typename: 'Domain',
      id: globalIdOf('Domain', MOCK_PROJECT_UUID),
      name: 'default',
    },
    project: {
      __typename: 'Project',
      id: globalIdOf('Project', MOCK_PROJECT_UUID),
      entityId: MOCK_PROJECT_UUID,
      name: 'default',
    },
    resourceGroup: {
      __typename: 'ResourceGroup',
      id: globalIdOf('ResourceGroup', MOCK_PROJECT_UUID),
      name: 'default',
    },
    user: {
      __typename: 'User',
      id: globalIdOf('User', MOCK_USER_UUID),
      entityId: MOCK_USER_UUID,
      email: 'admin@lablup.com',
    },
    dependencies: [],
    idleChecks: { __typename: 'SessionIdleCheckPage', items: [] },
    kernels: { __typename: 'KernelPage', items: [createMockKernel()] },
    ...overrides,
  };
}

export function sessionListMockResponse(
  sessionNodes: ReadonlyArray<Record<string, unknown>> = [
    createMockSessionNode(),
  ],
) {
  return {
    mySessions: {
      __typename: 'SessionPage',
      totalCount: sessionNodes.length,
      items: sessionNodes,
    },
    counts: {
      __typename: 'SessionAggregate',
      total: {
        __typename: 'SessionAggregateValues',
        count: sessionNodes.length,
      },
      groups: [
        {
          __typename: 'SessionAggregateGroup',
          key: {
            __typename: 'SessionAggregateKey',
            sessionType: 'INTERACTIVE',
          },
          count: sessionNodes.length,
        },
      ],
    },
  };
}
