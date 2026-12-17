/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { Form } from '../../form-engine';
import ResourceAllocationFormItems, {
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
} from './ResourceAllocationFormItems';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, waitFor } from '@testing-library/react';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3411).
 *
 * ResourceAllocationFormItems is form-fragment tier: it takes a REQUIRED
 * non-null `project` prop and never reads the ambient current project. These
 * tests exercise external behavior only — the query variables of the
 * resource-group query and the parameters of the resource-limit preset check
 * must carry exactly the passed project, never the (deliberately different)
 * mocked ambient one.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

// Decoy ambient project: if the component (or the resource-limit hook's
// resource-group guard) still read ambient state, the assertions below on
// query variables / check parameters would surface `ambient-project-*`.
vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({
    id: 'ambient-project-id',
    name: 'ambient-project-name',
  }),
  useCurrentResourceGroup: () => ({
    id: 'ambient-group-id',
    name: 'ambient-group-name',
  }),
  useResourceGroupsForCurrentProject: () => ({
    nonSftpResourceGroups: [],
  }),
}));

vi.mock('../../hooks/hooksUsingRelay', () => ({
  useCurrentResourcePolicyLazyLoadQuery: () => [
    {
      resourcePolicy: {
        maxContainersPerSession: 4,
        maxConcurrentSessions: 10,
      },
    },
    vi.fn(),
  ],
}));

vi.mock('../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlots: () => [{ cpu: 'count', mem: 'bytes' }, vi.fn()],
    useResourceSlotsDetails: () => ({
      isLoading: false,
      resourceSlotsInRG: {
        cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
        mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
      },
      mergedResourceSlots: {
        cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
        mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
      },
      deviceMetaData: undefined,
      refresh: vi.fn(),
    }),
  };
});

const PASSED_PROJECT = {
  id: 'passed-project-id',
  name: 'passed-project-name',
};

const renderFormItems = ({
  autoResolve = true,
}: { autoResolve?: boolean } = {}) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const resolvedOperations: Array<{
    name: string;
    variables: Record<string, unknown>;
  }> = [];
  if (autoResolve) {
    // One resolver per query: the group list, the group id, the presets and the limits.
    _.times(8, () =>
      environment.mock.queueOperationResolver((operation) => {
        resolvedOperations.push({
          name: operation.request.node.params.name,
          variables: operation.request.variables,
        });
        return MockPayloadGenerator.generate(operation, {
          ResourceGroupPage: () => ({
            items: [
              { id: 'node-mock-rg', entityId: 'mock-rg-id', name: 'mock-rg' },
            ],
          }),
          ResourcePresetAvailabilitiesPayload: () => ({ presets: [] }),
        });
      }),
    );
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={null}>
          <Form
            initialValues={{
              ...RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
              resourceGroup: 'mock-rg',
            }}
          >
            <ResourceAllocationFormItems project={PASSED_PROJECT} />
          </Form>
        </Suspense>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  return { environment, resolvedOperations };
};

describe('ResourceAllocationFormItems project prop contract (ADR-0001)', () => {
  it('scopes the accessible resource-group query to exactly the passed project', async () => {
    // Leave the operation pending so its request is inspectable.
    const { environment } = renderFormItems({ autoResolve: false });

    await waitFor(() => {
      expect(environment.mock.getAllOperations()).not.toHaveLength(0);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(
      'ResourceAllocationFormItemsQuery',
    );
    // The query carries exactly the passed project's id — never the ambient one.
    expect(operation.request.variables.projectId).toBe('passed-project-id');
  });

  it('scopes the preset availability and the limits to the passed project', async () => {
    const { resolvedOperations } = renderFormItems();

    await waitFor(() => {
      expect(_.map(resolvedOperations, 'name')).toEqual(
        expect.arrayContaining([
          'useSessionResourcePresetsQuery',
          'useResourceLimitAndRemainingQuery',
        ]),
      );
    });
    // The group the form holds is resolved inside the passed project.
    expect(resolvedOperations).toContainEqual({
      name: 'useSessionResourcePresetsGroupQuery',
      variables: {
        projectIds: ['passed-project-id'],
        name: 'mock-rg',
        skip: false,
      },
    });
    expect(resolvedOperations).toContainEqual({
      name: 'useSessionResourcePresetsQuery',
      variables: {
        projectId: 'passed-project-id',
        resourceGroupId: 'mock-rg-id',
        skip: false,
      },
    });
    expect(resolvedOperations).toContainEqual({
      name: 'useResourceLimitAndRemainingQuery',
      variables: {
        projectId: 'passed-project-id',
        resourceGroupId: 'mock-rg-id',
        skip: false,
      },
    });
    // Nothing is read for the ambient project.
    expect(JSON.stringify(resolvedOperations)).not.toContain('ambient-');
  });
});
