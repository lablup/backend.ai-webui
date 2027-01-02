/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../__test__/fakeResourceGroups';
import { useStartSession } from './useStartSession';
import { renderHook, waitFor } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('./useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification: vi.fn() }),
}));
vi.mock('./useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project-name' }),
  useCurrentResourceGroupState: () => [undefined, vi.fn()],
}));
vi.mock('./useDefaultImagesWithFallback', () => ({
  useResolveImageReference: () => vi.fn(),
}));
vi.mock('./useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => ({ hideAgents: true }),
}));

/** Answers the default resource group lookup made before the image lookup. */
const answerDefaultGroup = async (
  environment: ReturnType<typeof createMockEnvironment>,
  groups: FakeResourceGroup[] = [{ name: 'default-group', usable: true }],
) => {
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  const lookup = environment.mock.getMostRecentOperation();
  expect(lookup.request.node.params.name).toBe('defaultResourceGroupQuery');
  environment.mock.resolve(
    lookup,
    MockPayloadGenerator.generate(lookup, {
      ...fakeResourceGroupResolvers(groups),
    }),
  );
  return lookup;
};

/** Answers the id lookup of the resource group named by the session. */
const answerGroupId = async (
  environment: ReturnType<typeof createMockEnvironment>,
  items: Array<{ entityId: string }> = [{ entityId: 'group-entity-id' }],
) => {
  await waitFor(() =>
    expect(
      environment.mock.getMostRecentOperation().request.node.params.name,
    ).toBe('useStartSessionResourceGroupQuery'),
  );
  const lookup = environment.mock.getMostRecentOperation();
  environment.mock.resolve(
    lookup,
    MockPayloadGenerator.generate(lookup, {
      ResourceGroupPage: () => ({ items }),
    }),
  );
  return lookup;
};

/** Starts a session by image name and answers the image lookup with `items`. */
const startByImageName = async (
  manual: string,
  items: Array<{ id: string; entityId: string }>,
) => {
  const environment = createMockEnvironment();
  const { result } = renderHook(() => useStartSession(), {
    wrapper: ({ children }) => (
      <RelayEnvironmentProvider environment={environment}>
        {children}
      </RelayEnvironmentProvider>
    ),
  });

  const started = result.current.startSessionWithDefault({
    sessionName: 'my-session',
    environments: { manual },
  });
  started.catch(() => {});

  await answerDefaultGroup(environment);
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  const lookup = environment.mock.getMostRecentOperation();
  environment.mock.resolve(
    lookup,
    MockPayloadGenerator.generate(lookup, {
      ImagePage: () => ({ items }),
    }),
  );
  if (items.length > 0) await answerGroupId(environment);
  return { environment, lookup, started };
};

describe('useStartSession image lookup by name', () => {
  it('sends the entityId of an image the project may use, such as a domain-only one', async () => {
    const { environment, lookup } = await startByImageName(
      'cr.backend.ai/domain-only/python:3.9',
      [{ id: 'image-node-id', entityId: 'image-entity-id' }],
    );

    expect(lookup.request.node.params.name).toBe('useStartSessionImageIdQuery');
    expect(lookup.request.variables).toEqual({
      projectId: 'project-id',
      filter: { name: { equals: 'cr.backend.ai/domain-only/python:3.9' } },
    });
    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.variables.input,
      ).toMatchObject({
        projectId: 'project-id',
        imageId: 'image-entity-id',
      }),
    );
  });

  it('looks up a name with an `@architecture` suffix by that architecture', async () => {
    const { lookup } = await startByImageName(
      'cr.backend.ai/stable/python:3.9@aarch64',
      [{ id: 'image-node-id', entityId: 'image-entity-id' }],
    );

    expect(lookup.request.variables.filter).toEqual({
      name: { equals: 'cr.backend.ai/stable/python:3.9' },
      architecture: { equals: 'aarch64' },
    });
  });

  it('fails when no image of the project has the name', async () => {
    const { environment, started } = await startByImageName(
      'cr.backend.ai/stable/missing:1.0',
      [],
    );

    await expect(started).rejects.toThrow(
      'The image "cr.backend.ai/stable/missing:1.0" was not found.',
    );
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});

describe('useStartSession resource slots', () => {
  const sentResources = async (resource: {
    cpu: number;
    mem: string;
    acceleratorType?: string;
    accelerator?: number;
  }) => {
    const environment = createMockEnvironment();
    const { result } = renderHook(() => useStartSession(), {
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          {children}
        </RelayEnvironmentProvider>
      ),
    });

    result.current
      .startSessionWithDefault({
        sessionName: 'my-session',
        environments: { manual: 'cr.backend.ai/stable/python:3.9' },
        resource,
      })
      .catch(() => {});
    await answerDefaultGroup(environment);
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    const lookup = environment.mock.getMostRecentOperation();
    environment.mock.resolve(
      lookup,
      MockPayloadGenerator.generate(lookup, {
        ImagePage: () => ({
          items: [{ id: 'image-node-id', entityId: 'image-entity-id' }],
        }),
      }),
    );
    await answerGroupId(environment);

    return waitFor(() => {
      const sent =
        environment.mock.getMostRecentOperation().request.variables.input
          ?.resources;
      expect(sent).toBeDefined();
      return sent;
    });
  };

  it.each([
    ['cuda.mem', 16, '17179869184'],
    ['cuda.device', 2, '2'],
    ['cuda.shares', 2.5, '2.5'],
  ])(
    'sends the memory, the cpu and %s %s as %s',
    async (acceleratorType, accelerator, quantity) => {
      expect(
        await sentResources({
          cpu: 1,
          mem: '95.367431640625m',
          acceleratorType,
          accelerator,
        }),
      ).toEqual([
        { slotName: 'cpu', quantity: '1' },
        { slotName: 'mem', quantity: '100000000' },
        { slotName: acceleratorType, quantity },
      ]);
    },
  );

  it('sends no accelerator of 0', async () => {
    expect(
      await sentResources({
        cpu: 2,
        mem: '1g',
        acceleratorType: 'cuda.mem',
        accelerator: 0,
      }),
    ).toEqual([
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '1073741824' },
    ]);
  });
});

describe('useStartSession resource group lookup by name', () => {
  const startInGroup = async (items: Array<{ entityId: string }>) => {
    const environment = createMockEnvironment();
    const { result } = renderHook(() => useStartSession(), {
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          {children}
        </RelayEnvironmentProvider>
      ),
    });
    const started = result.current.startSessionWithDefault({
      sessionName: 'my-session',
      environments: { manual: 'cr.backend.ai/stable/python:3.9' },
      resourceGroup: 'my-group',
    });
    started.catch(() => {});

    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    const imageLookup = environment.mock.getMostRecentOperation();
    environment.mock.resolve(
      imageLookup,
      MockPayloadGenerator.generate(imageLookup, {
        ImagePage: () => ({
          items: [{ id: 'image-node-id', entityId: 'image-entity-id' }],
        }),
      }),
    );
    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('useStartSessionResourceGroupQuery'),
    );
    const lookup = environment.mock.getMostRecentOperation();
    environment.mock.resolve(
      lookup,
      MockPayloadGenerator.generate(lookup, {
        ResourceGroupPage: () => ({ items }),
      }),
    );
    return { environment, lookup, started };
  };

  it('sends the id of a resource group the project can use', async () => {
    const { environment, lookup } = await startInGroup([
      { entityId: 'group-entity-id' },
    ]);
    expect(lookup.request.node.params.text).toContain('usableResourceGroups');
    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.variables.input,
      ).toMatchObject({ resourceGroupId: 'group-entity-id' }),
    );
  });

  it('fails when the project cannot use the named resource group', async () => {
    const { environment, started } = await startInGroup([]);
    await expect(started).rejects.toThrow(
      'The resource group "my-group" was not found.',
    );
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});

describe('useStartSession without a named resource group', () => {
  const start = async (groups: FakeResourceGroup[]) => {
    const environment = createMockEnvironment();
    const { result } = renderHook(() => useStartSession(), {
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          {children}
        </RelayEnvironmentProvider>
      ),
    });
    const started = result.current.startSessionWithDefault({
      sessionName: 'my-session',
      environments: { manual: 'cr.backend.ai/stable/python:3.9' },
    });
    started.catch(() => {});
    const lookup = await answerDefaultGroup(environment, groups);
    expect(lookup.request.variables.projectId).toBe('project-id');
    return { environment, started };
  };

  it('creates the session in the default resource group of the project', async () => {
    const { environment } = await start([
      { name: 'a-project-only', usable: false },
      { name: 'b-first', usable: true },
      { name: 'z-default', isDefault: true, usable: true },
    ]);
    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('useStartSessionImageIdQuery'),
    );
    const image = environment.mock.getMostRecentOperation();
    environment.mock.resolve(
      image,
      MockPayloadGenerator.generate(image, {
        ImagePage: () => ({
          items: [{ id: 'image-node-id', entityId: 'image-entity-id' }],
        }),
      }),
    );
    const lookup = await answerGroupId(environment);
    expect(lookup.request.variables.name).toBe('z-default');
    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.variables.input,
      ).toMatchObject({ resourceGroupId: 'group-entity-id' }),
    );
  });

  it('requests no session when the project has no usable resource group', async () => {
    const { environment, started } = await start([
      { name: 'a-project-only', usable: false },
    ]);
    await expect(started).rejects.toThrow(
      'resourceGroup.NoScalingGroupAssignedToThisProject',
    );
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });

  it('reports an unread project as a failed lookup, not as one without groups', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: { project: null },
    }));
    const { result } = renderHook(() => useStartSession(), {
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          {children}
        </RelayEnvironmentProvider>
      ),
    });

    await expect(
      result.current.startSessionWithDefault({
        sessionName: 'my-session',
        environments: { manual: 'cr.backend.ai/stable/python:3.9' },
      }),
    ).rejects.toThrow('error.FailedToLoadTableData');
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
