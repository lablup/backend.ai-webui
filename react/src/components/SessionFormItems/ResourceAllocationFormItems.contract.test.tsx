/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { Form } from '../../form-engine';
import { RESOURCE_ALLOCATION_INITIAL_FORM_VALUES } from '../../helper/resourceAllocationDefaults';
import ResourceAllocationFormItems from './ResourceAllocationFormItems';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  cpuAssignable,
}: { autoResolve?: boolean; cpuAssignable?: string } = {}) => {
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
          EffectiveResourceLimits: () => ({
            assignable: cpuAssignable
              ? [{ slotName: 'cpu', quantity: cpuAssignable }]
              : [],
            breakdown: {
              user: { limits: [], used: [], assignable: [] },
              project: null,
              domain: { limits: [], used: [], assignable: [] },
              resourceGroup: null,
            },
          }),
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
            <Form.Item shouldUpdate noStyle>
              {(form) => (
                <button
                  type="button"
                  onClick={() => form.validateFields().catch(() => {})}
                >
                  validate
                </button>
              )}
            </Form.Item>
          </Form>
        </Suspense>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  return { environment, resolvedOperations };
};

describe('ResourceAllocationFormItems project prop contract (ADR-0001)', () => {
  it('lists the resource groups of exactly the passed project', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const { resolvedOperations } = renderFormItems();

    // The list is read when the select opens.
    await user.click(
      await screen.findByRole('combobox', { name: /session.ResourceGroup/ }),
    );
    await waitFor(() => {
      expect(_.map(resolvedOperations, 'name')).toContain(
        'ProjectResourceGroupNameSelectPaginatedQuery',
      );
    });
    const selectQueries = _.filter(resolvedOperations, (operation) =>
      _.startsWith(operation.name, 'ProjectResourceGroupNameSelect'),
    );
    expect(selectQueries.length).toBeGreaterThan(0);
    _.forEach(selectQueries, (operation) => {
      expect(operation.variables.projectId).toBe('passed-project-id');
    });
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
        projectId: 'passed-project-id',
        name: 'mock-rg',
        skipLinked: true,
        skipUsable: false,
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

describe('ResourceAllocationFormItems CPU allocation warning', () => {
  const WARNING = 'session.launcher.InsufficientAllocationOfResourcesWarning';

  // Without an image the minimum is 1 core.
  it.each([
    ['1', 0],
    ['0.5', 1],
  ])('with %s core assignable', async (cpuAssignable, warnings) => {
    const user = userEvent.setup();
    const { resolvedOperations } = renderFormItems({ cpuAssignable });
    await waitFor(() =>
      expect(_.map(resolvedOperations, 'name')).toContain(
        'useResourceLimitAndRemainingQuery',
      ),
    );
    await screen.findByText('CPU');
    await user.click(screen.getByRole('button', { name: 'validate' }));

    // Once visible under the input and once for assistive tech.
    await waitFor(() =>
      expect(screen.queryAllByText(WARNING).length > 0 ? 1 : 0).toBe(warnings),
    );
  });
});
