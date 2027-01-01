/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupDetailDrawerTestQuery } from '../../../__generated__/ResourceGroupDetailDrawerTestQuery.graphql';
import { BAIApp } from '../../../app-shim';
import ResourceGroupDetailDrawer from './ResourceGroupDetailDrawer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// The slot list is read over REST.
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: {},
    resourceSlotsInRG: {},
  }),
}));

// The usage sections have their own tests; here they print the scope they get.
const usage = vi.hoisted(() => ({ isNodeBroken: false, brokenGroupId: '' }));
vi.mock('../../../components/ScopedNodeUsageTrend', () => ({
  default: ({ scope }: { scope: { resourceGroupId: string } }) => {
    if (usage.isNodeBroken || scope.resourceGroupId === usage.brokenGroupId)
      throw new Error('node metrics');
    return <div data-testid="node-usage">{JSON.stringify(scope)}</div>;
  },
}));
vi.mock('../../../components/ScopedUsageTrend', () => ({
  default: ({ scope }: { scope: { resourceGroupId: string } }) => {
    if (scope.resourceGroupId === usage.brokenGroupId)
      throw new Error('session metrics');
    return <div data-testid="session-usage">{JSON.stringify(scope)}</div>;
  },
}));

const PROFILE_ID = '00000000-0000-0000-0000-0000000000a1';
const GROUP_ID = '00000000-0000-0000-0000-0000000000b1';
const OTHER_GROUP_ID = '00000000-0000-0000-0000-0000000000b2';

const Host = ({ id }: { id: string }) => {
  const data = useLazyLoadQuery<ResourceGroupDetailDrawerTestQuery>(
    graphql`
      query ResourceGroupDetailDrawerTestQuery($id: UUID!) {
        resourceGroup(id: $id) {
          ...ResourceGroupDetailDrawerFragment
        }
      }
    `,
    { id },
  );
  return (
    <ResourceGroupDetailDrawer open resourceGroupFrgmt={data.resourceGroup} />
  );
};

const LocationProbe = () => {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{`${pathname}${search}`}</div>;
};

const renderDrawer = () => {
  const environment = createMockEnvironment();
  const resolve = () => {
    environment.mock.queueOperationResolver((operation) => {
      resolve();
      return MockPayloadGenerator.generate(operation, {
        ResourceGroup: () => ({
          // Each group answers with the id it was asked for.
          entityId: operation.request.variables.id ?? GROUP_ID,
          name: 'rg-a',
          allowedSessionTypes: [],
        }),
        SchedulingProfile: () => ({
          entityId: PROFILE_ID,
          name: 'gpu-share',
          scheduler: 'fair-share',
          defaultPriority: 17,
          defaultIsPreemptible: true,
          defaultAgentSelectionPolicy: 'STRICT',
          handlerOptions: {},
        }),
        SessionProfileKernel: () => ({
          sharedMemory: null,
          resources: [],
          startupCommand: null,
          bootstrapScript: null,
          batchTimeoutSeconds: null,
          image: null,
        }),
      });
    });
  };
  resolve();
  const tree = (id: string) => (
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <BAIApp>
            <Suspense fallback={null}>
              <Host id={id} />
            </Suspense>
            <LocationProbe />
          </BAIApp>
        </MemoryRouter>
      </QueryClientProvider>
    </RelayEnvironmentProvider>
  );
  const client = new QueryClient();
  const { rerender } = render(tree(GROUP_ID));
  return { showGroup: (id: string) => rerender(tree(id)) };
};

describe('ResourceGroupDetailDrawer scheduling profile', () => {
  it('shows the profile with its scheduler and links to its page', async () => {
    const user = userEvent.setup();
    renderDrawer();

    expect(
      await screen.findByText('gpu-share (FAIR-SHARE)'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('link', { name: 'schedulingProfile.ViewProfile' }),
    );
    expect(screen.getByTestId('location')).toHaveTextContent(
      `/admin/scheduler/profiles/${PROFILE_ID}?tab=ordering`,
    );
  });

  it('shows the session defaults and links to where they are changed', async () => {
    const user = userEvent.setup();
    renderDrawer();

    expect(await screen.findByText('17')).toBeInTheDocument();
    expect(
      screen.getByText('resourceGroup.AgentSelectionStrict'),
    ).toBeInTheDocument();
    // Only the session profile section has an edit button.
    expect(screen.getAllByRole('button', { name: 'button.Edit' })).toHaveLength(
      1,
    );
    await user.click(
      screen.getByRole('link', { name: 'schedulingProfile.EditInProfile' }),
    );
    expect(screen.getByTestId('location')).toHaveTextContent(
      `/admin/scheduler/profiles/${PROFILE_ID}?tab=session`,
    );
  });
});

describe('ResourceGroupDetailDrawer usage', () => {
  afterEach(() => {
    usage.isNodeBroken = false;
    usage.brokenGroupId = '';
  });

  it('reads both usage sections over the group only', async () => {
    renderDrawer();

    const scope = JSON.stringify({ resourceGroupId: GROUP_ID });
    expect(await screen.findByTestId('node-usage')).toHaveTextContent(scope);
    expect(screen.getByTestId('session-usage')).toHaveTextContent(scope);
  });

  it('keeps the rest of the drawer when one section fails', async () => {
    usage.isNodeBroken = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderDrawer();

    expect(
      await screen.findByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('session-usage')).toBeInTheDocument();
    expect(screen.getByText('gpu-share (FAIR-SHARE)')).toBeInTheDocument();
  });

  it('drops the errors of one group when another is shown', async () => {
    usage.brokenGroupId = GROUP_ID;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { showGroup } = renderDrawer();
    expect(
      await screen.findAllByRole('heading', { name: 'errorBoundary.Title' }),
    ).toHaveLength(2);
    expect(screen.queryByTestId('node-usage')).not.toBeInTheDocument();
    expect(screen.queryByTestId('session-usage')).not.toBeInTheDocument();

    showGroup(OTHER_GROUP_ID);

    const scope = JSON.stringify({ resourceGroupId: OTHER_GROUP_ID });
    expect(await screen.findByTestId('node-usage')).toHaveTextContent(scope);
    expect(screen.getByTestId('session-usage')).toHaveTextContent(scope);
    expect(
      screen.queryByRole('button', { name: 'errorBoundary.ReloadPage' }),
    ).not.toBeInTheDocument();
  });
});
