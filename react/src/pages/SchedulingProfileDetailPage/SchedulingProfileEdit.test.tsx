/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SchedulingProfileDetailPage from './SchedulingProfileDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIApp } from 'backend.ai-ui';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({ md: true }),
}));

vi.mock('../../hooks/backendai', () => ({
  useResourceSlotsDetails: () => ({
    resourceSlotsInRG: { cpu: {}, mem: {} },
    mergedResourceSlots: {},
  }),
}));

const PROFILE_ID = '11111111-1111-4111-8111-111111111111';

const renderPage = (tab: string) => {
  const environment = createMockEnvironment();
  const resolve = () => {
    environment.mock.queueOperationResolver((operation) => {
      // Mutations are resolved by each test.
      if (operation.request.node.params.operationKind === 'mutation') {
        resolve();
        return undefined as never;
      }
      resolve();
      return MockPayloadGenerator.generate(operation, {
        SchedulingProfile: () => ({
          id: 'profile-node',
          name: 'gpu-share',
          scheduler: 'fifo',
          schedulerSettings: { unknown_key: 1 },
          pendingTimeoutSeconds: 0,
          handlerOptions: {},
        }),
        SchedulingFairShare: () => ({
          halfLifeDays: 7,
          lookbackDays: 28,
          defaultWeight: '1.0000',
          resourceWeights: [],
        }),
        ResourceGroupPage: () => ({
          items: [{ name: 'gpu-a100' }],
          totalCount: 1,
        }),
      });
    });
  };
  resolve();
  const router = createMemoryRouter(
    [
      {
        path: '/profiles/:profileId',
        element: (
          <NuqsAdapter>
            <Suspense fallback="loading">
              <SchedulingProfileDetailPage />
            </Suspense>
          </NuqsAdapter>
        ),
      },
    ],
    { initialEntries: [`/profiles/${PROFILE_ID}?tab=${tab}`] },
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIApp>
        <RouterProvider router={router} />
      </BAIApp>
    </RelayEnvironmentProvider>,
  );
  const pending = () =>
    environment.mock
      .getAllOperations()
      .filter((op) => op.request.node.params.operationKind === 'mutation');
  return { environment, router, pending };
};

const startEditing = async () => {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'button.Edit' }));
  return user;
};

const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'button.Save' }));

describe('editing a scheduling profile', () => {
  it('sends only the changed values and keeps the unknown settings', async () => {
    const { pending } = renderPage('ordering');
    const user = await startEditing();

    expect(
      await screen.findByText('schedulingProfile.AppliesToResourceGroups'),
    ).toBeInTheDocument();
    await user.type(
      screen.getByRole('spinbutton', { name: 'schedulingProfile.RetryCount' }),
      '5',
    );
    await user.tab();
    await save(user);

    await waitFor(() => expect(pending()).toHaveLength(1));
    expect(pending()[0].request.variables).toEqual({
      id: PROFILE_ID,
      input: {
        schedulerSettings: { unknown_key: 1, num_retries_to_skip: 5 },
      },
    });
  });

  it('sends nothing when nothing changed', async () => {
    const { pending } = renderPage('ordering');
    const user = await startEditing();
    await save(user);

    expect(
      await screen.findByRole('button', { name: 'button.Edit' }),
    ).toBeInTheDocument();
    expect(pending()).toHaveLength(0);
  });

  it('keeps the input and shows the reason on its field when the server refuses', async () => {
    const { environment, pending } = renderPage('ordering');
    const user = await startEditing();
    const input = screen.getByRole('spinbutton', {
      name: 'schedulingProfile.RetryCount',
    });
    await user.type(input, '5');
    await user.tab();
    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));

    act(() => {
      environment.mock.resolve(pending()[0], {
        data: null,
        errors: [
          {
            message: 'invalid settings',
            extensions: {
              errors: [{ field: 'settings.num_retries_to_skip', rule: 'type' }],
            },
          },
        ],
        // A refused mutation answers with `errors` and no data.
      } as never);
    });

    expect(
      await screen.findByText('error.InvalidInputValue'),
    ).toBeInTheDocument();
    expect(input).toHaveValue('5');
    expect(
      screen.getByRole('button', { name: 'button.Save' }),
    ).toBeInTheDocument();
  });

  it('tells that only the values were saved when the weights fail', async () => {
    const { environment, pending } = renderPage('fairShare');
    const user = await startEditing();
    const halfLife = screen.getByRole('spinbutton', {
      name: 'fairShare.HalfLifeDays',
    });
    await user.clear(halfLife);
    await user.type(halfLife, '14');
    const cpu = screen.getByRole('spinbutton', { name: 'cpu' });
    await user.type(cpu, '2');
    await user.tab();
    await save(user);

    await waitFor(() => expect(pending()).toHaveLength(1));
    expect(pending()[0].request.variables.input).toEqual({
      fairShare: { halfLifeDays: 14 },
    });
    act(() => {
      environment.mock.resolve(
        pending()[0],
        MockPayloadGenerator.generate(pending()[0]),
      );
    });
    await waitFor(() =>
      expect(pending()[0]?.request.node.params.name).toBe(
        'SchedulingProfileEditFormWeightsMutation',
      ),
    );
    act(() => {
      environment.mock.rejectMostRecentOperation(new Error('no such slot'));
    });

    expect(
      await screen.findByText('schedulingProfile.ValuesSavedButWeightsFailed'),
    ).toBeInTheDocument();
    expect(cpu).toHaveValue('2');

    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));
    expect(pending()[0].request.variables.input).toEqual({
      weights: [{ slotName: 'cpu', weight: '2' }],
    });
  });

  it('asks before it drops unsaved input on another category', async () => {
    const { router } = renderPage('ordering');
    const user = await startEditing();
    await user.type(
      screen.getByRole('spinbutton', { name: 'schedulingProfile.RetryCount' }),
      '5',
    );
    await user.tab();

    await user.click(
      screen.getByRole('button', { name: 'schedulingProfile.Placement' }),
    );
    expect(
      await screen.findByText('schedulingProfile.LeaveWithoutSaving'),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?tab=ordering');

    await user.click(screen.getByRole('button', { name: 'button.Discard' }));
    await waitFor(() =>
      expect(router.state.location.search).toBe('?tab=placement'),
    );
    expect(
      screen.getByRole('button', { name: 'button.Edit' }),
    ).toBeInTheDocument();
  });
});
