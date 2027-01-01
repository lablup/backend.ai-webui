/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../__test__/fakeResourceGroups';
import {
  useResourceGroupIdByName,
  useSessionResourcePresets,
} from './useSessionResourcePresets';
import { renderHook, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const GROUP_IDS: Record<string, string> = {
  'group-a': 'group-a-id',
  'group-b': 'group-b-id',
};

// Both groups answer for the same preset id with their own values.
const PRESET_QUANTITY_BY_GROUP_ID: Record<string, string> = {
  'group-a-id': '2',
  'group-b-id': '8',
};

const resolve = (
  operation: Parameters<typeof MockPayloadGenerator.generate>[0],
) => {
  const variables = operation.request.variables;
  return MockPayloadGenerator.generate(operation, {
    ResourceGroupPage: () => ({
      items: [
        {
          id: `node-${variables.name}`,
          entityId: GROUP_IDS[variables.name] ?? 'unknown-id',
        },
      ],
    }),
    ResourcePresetAvailabilitiesPayload: () => ({
      presets: [
        {
          presetId: 'shared-preset-id',
          name: 'shared-preset',
          resourceSlots: [
            {
              slotName: 'cpu',
              quantity: PRESET_QUANTITY_BY_GROUP_ID[variables.resourceGroupId],
            },
          ],
          sharedMemory: null,
          resourceGroupId: variables.resourceGroupId,
          available: variables.resourceGroupId === 'group-a-id',
        },
      ],
    }),
  });
};

describe('useSessionResourcePresets (ADR 0055)', () => {
  it('shows the values of the selected resource group, not of the one before it', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) => resolve(operation));
    environment.mock.queueOperationResolver((operation) => resolve(operation));
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>{children}</Suspense>
      </RelayEnvironmentProvider>
    );
    const { result, rerender } = renderHook(
      ({ resourceGroupName }: { resourceGroupName: string }) =>
        useSessionResourcePresets({
          projectId: 'project-id',
          resourceGroupName,
          skip: false,
        }),
      { wrapper, initialProps: { resourceGroupName: 'group-a' } },
    );

    await waitFor(() =>
      expect(result.current?.[0]?.resourceSlots[0].quantity).toBe('2'),
    );
    expect(result.current?.[0]?.available).toBe(true);

    environment.mock.queueOperationResolver((operation) => resolve(operation));
    environment.mock.queueOperationResolver((operation) => resolve(operation));
    rerender({ resourceGroupName: 'group-b' });
    await waitFor(() =>
      expect(result.current?.[0]?.resourceSlots[0].quantity).toBe('8'),
    );
    expect(result.current?.[0]?.available).toBe(false);

    // The first group's answer is still its own after the switch back.
    rerender({ resourceGroupName: 'group-a' });
    await waitFor(() =>
      expect(result.current?.[0]?.resourceSlots[0].quantity).toBe('2'),
    );
    expect(result.current?.[0]?.available).toBe(true);
  });
});

describe('useResourceGroupIdByName', () => {
  const GROUPS: FakeResourceGroup[] = [
    { name: 'project-only', usable: false },
    { name: 'shared', usable: true },
  ];

  const renderId = (resourceGroupName: string, usableOnly?: boolean) => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ...fakeResourceGroupResolvers(GROUPS),
      }),
    );
    return renderHook(
      () => ({
        id: useResourceGroupIdByName({
          projectId: 'project-id',
          resourceGroupName,
          usableOnly,
        }),
      }),
      {
        wrapper: ({ children }) => (
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>{children}</Suspense>
          </RelayEnvironmentProvider>
        ),
      },
    ).result;
  };

  it.each([
    ['project-only', true, null],
    ['gone', false, null],
    ['shared', true, 'shared-id'],
    ['project-only', false, 'project-only-id'],
    ['project-only', undefined, 'project-only-id'],
  ])('%s with usableOnly %s is %s', async (name, usableOnly, id) => {
    const result = renderId(name, usableOnly);
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(result.current.id).toBe(id);
  });
});

describe('useResourceGroupIdByName without an answer', () => {
  it('is `undefined`, not "no such group", when the project is not readable', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: { project: null },
    }));
    const { result } = renderHook(
      () => ({
        id: useResourceGroupIdByName({
          projectId: 'project-id',
          resourceGroupName: 'shared',
          usableOnly: true,
        }),
      }),
      {
        wrapper: ({ children }) => (
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>{children}</Suspense>
          </RelayEnvironmentProvider>
        ),
      },
    );
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(result.current.id).toBeUndefined();
  });
});
