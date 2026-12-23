/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SchedulerPage from './SchedulerPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('./components/FairShareItems/FairShareList', () => ({
  default: () => <div>fair-share-steps</div>,
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));

const PROFILE = {
  entityId: '11111111-1111-4111-8111-111111111111',
  name: 'gpu-share',
  scheduler: 'fair-share',
  schedulerSettings: { num_retries_to_skip: 3 },
  agentSelector: 'concentrated',
  agentSelectorSettings: {},
  pendingTimeoutSeconds: 3600,
  allowFractionalResourceFragmentation: false,
  defaultTier: 20,
  defaultPriority: 5,
  defaultIsPreemptible: false,
  defaultAgentSelectionPolicy: 'STRICT',
  cudaShareUnitMemory: 1073741824,
  handlerOptions: { schedule: { timeout: 30 } },
};
const PREEMPTION = {
  enabled: true,
  order: 'NEWEST',
  mode: 'RESCHEDULE',
  minRuntimeSeconds: 60,
  victimScope: 'PROJECT',
};
const FAIR_SHARE = {
  halfLifeDays: 3,
  lookbackDays: 14,
  defaultWeight: '2.5',
};
const WEIGHTS = [{ slotName: 'cpu', weight: '2' }];
const DEPLOYMENT = {
  defaultAgentSelectionPolicy: 'STRICT',
  defaultDeployingTimeoutSeconds: 600,
  routeCleanupTargetStatuses: ['DEGRADED'],
};

const LocationProbe = () => {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{pathname + search}</div>;
};

const renderPage = (entry = '/admin/scheduler') => {
  const environment = createMockEnvironment();
  const resolveQueries = () => {
    environment.mock.queueOperationResolver((operation) => {
      // Mutations stay pending for the test to answer.
      if (operation.request.node.params.operationKind === 'mutation') {
        return null;
      }
      resolveQueries();
      return MockPayloadGenerator.generate(operation, {
        SchedulingProfilePage: () => ({ totalCount: 1, items: [PROFILE] }),
        SchedulingProfile: () => PROFILE,
        SchedulingPreemption: () => PREEMPTION,
        SchedulingFairShare: () => ({
          ...FAIR_SHARE,
          resourceWeights: WEIGHTS,
        }),
        SchedulingDeployment: () => DEPLOYMENT,
        ResourceGroupPage: () => ({
          totalCount: 2,
          items: [{ name: 'default' }],
        }),
      });
    });
  };
  resolveQueries();
  // nuqs reads the address bar, so the router has to own it.
  window.history.replaceState(null, '', entry);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BrowserRouter>
        <NuqsAdapter defaultOptions={{ shallow: false }}>
          <Suspense fallback="loading">
            <Routes>
              <Route path="/admin/scheduler" element={<SchedulerPage />} />
              <Route path="*" element={null} />
            </Routes>
          </Suspense>
          <LocationProbe />
        </NuqsAdapter>
      </BrowserRouter>
    </RelayEnvironmentProvider>,
  );
  return { environment };
};

const pendingMutation = (
  environment: ReturnType<typeof createMockEnvironment>,
) =>
  waitFor(() => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.operationKind).toBe('mutation');
    return operation;
  });

const location = () => screen.getByTestId('location');

// jsdom has no width, so the row actions fold into the more menu.
const clickRowAction = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await screen.findByRole('link', { name: 'gpu-share' });
  await user.click(
    screen.getByRole('button', {
      name: 'comp:BAINameActionCell.MoreActions',
    }),
  );
  await user.click(await screen.findByRole('menuitem', { name }));
};

describe('SchedulerPage', () => {
  it('opens on the profile list', async () => {
    renderPage();

    expect(
      await screen.findByRole('link', { name: 'gpu-share' }),
    ).toHaveAttribute('href', `/admin/scheduler/profiles/${PROFILE.entityId}`);
    expect(screen.getByText('schedulingProfile.NameAndMore')).toBeVisible();
    expect(screen.queryByText('fair-share-steps')).not.toBeInTheDocument();
  });

  it.each([
    '/admin/scheduler?tab=fair-share',
    '/admin/scheduler?resourceGroup=default',
  ])('opens Fair Share at %s', async (entry) => {
    renderPage(entry);

    expect(await screen.findByText('fair-share-steps')).toBeInTheDocument();
    expect(location()).toHaveTextContent('tab=fair-share');
  });

  it('drops the conditions of a stored address the list does not offer', async () => {
    const { environment } = renderPage(
      `/admin/scheduler?filter=${encodeURIComponent('{"isActive":true}')}`,
    );

    await screen.findByRole('link', { name: 'gpu-share' });
    expect(
      vi.mocked(environment.execute).mock.calls[0][0].operation.request
        .variables.filter,
    ).toBeNull();
  });

  it.each([
    ['a name that is not an object', { name: 'gpu' }, null],
    [
      'two name conditions',
      { AND: [{ name: { iContains: 'g' } }, { name: { iContains: 'p' } }] },
      { AND: [{ name: { iContains: 'g' } }, { name: { iContains: 'p' } }] },
    ],
  ])('reads %s from the address', async (_case, stored, sent) => {
    const { environment } = renderPage(
      `/admin/scheduler?filter=${encodeURIComponent(JSON.stringify(stored))}`,
    );

    await screen.findByRole('link', { name: 'gpu-share' });
    expect(
      vi.mocked(environment.execute).mock.calls[0][0].operation.request
        .variables.filter,
    ).toEqual(sent);
  });

  it('copies every value and the slot weights into the new profile', async () => {
    const user = userEvent.setup();
    const { environment } = renderPage();

    await clickRowAction(user, 'button.Clone');
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox'), 'gpu-copy');
    await user.click(
      within(dialog).getByRole('button', { name: 'button.Clone' }),
    );

    const create = await pendingMutation(environment);
    const { entityId: _entityId, name: _name, ...values } = PROFILE;
    expect(create.request.variables.input).toEqual({
      ...values,
      name: 'gpu-copy',
      preemption: PREEMPTION,
      fairShare: FAIR_SHARE,
      deployment: DEPLOYMENT,
    });
    await act(async () =>
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          SchedulingProfile: () => ({ id: 'new-record', entityId: 'new-id' }),
        }),
      ),
    );

    const replace = await pendingMutation(environment);
    expect(replace.request.variables).toEqual({
      id: 'new-id',
      input: { weights: WEIGHTS },
    });
    await act(async () =>
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          SchedulingProfile: () => ({ id: 'new-record' }),
        }),
      ),
    );
    await waitFor(() =>
      expect(location()).toHaveTextContent('/admin/scheduler/profiles/new-id'),
    );
  });

  it('tells at the name field that the name is taken', async () => {
    const user = userEvent.setup();
    const { environment } = renderPage();

    await user.click(
      await screen.findByRole('button', {
        name: 'schedulingProfile.CreateProfile',
      }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox'), 'default');
    await user.click(
      within(dialog).getByRole('button', { name: 'button.Create' }),
    );

    const create = await pendingMutation(environment);
    expect(create.request.variables.input).toEqual({ name: 'default' });
    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: null,
        errors: [
          {
            message: 'scheduling profile conflict',
            extensions: { code: 'scheduling-profile_create_conflict' },
          },
        ],
      } as never),
    );

    expect(
      await within(dialog).findByText('schedulingProfile.NameInUse'),
    ).toBeInTheDocument();
  });

  it('deletes after the name is typed and keeps the reason of a refusal', async () => {
    const user = userEvent.setup();
    const { environment } = renderPage();

    await clickRowAction(user, 'button.Delete');
    const dialog = await screen.findByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: 'Delete' });
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    await user.type(within(dialog).getByRole('textbox'), 'gpu-share');
    await user.click(confirm);

    const purge = await pendingMutation(environment);
    expect(purge.request.variables).toEqual({ id: PROFILE.entityId });
    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: null,
        errors: [{ message: 'a resource group still uses the profile' }],
      } as never),
    );

    expect(
      await within(dialog).findByText(/a resource group still uses/),
    ).toBeInTheDocument();
  });
});
