/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SchedulingProfileDetailPage from './SchedulingProfileDetailPage';
import { InternationalizationProvider } from '@lablup/ui-common/i18n';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIApp } from 'backend.ai-ui';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const breakpoint = vi.hoisted(() => ({ md: true }));
const translate = vi.hoisted(() =>
  vi.fn((key: string, _params?: object) => key),
);

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: translate,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => breakpoint,
}));

vi.mock('../../hooks/backendai', () => ({
  useResourceSlotsDetails: () => ({
    resourceSlotsInRG: { cpu: {}, mem: {} },
    mergedResourceSlots: {},
  }),
}));

const PROFILE_ID = '11111111-1111-4111-8111-111111111111';

const renderPage = (
  tab?: string,
  groups = { items: [{ name: 'gpu-a100' }], totalCount: 1 },
  locale = 'en',
) => {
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
          cudaShareUnitMemory: '4294967296',
        }),
        SchedulingFairShare: () => ({
          halfLifeDays: 7,
          lookbackDays: 28,
          defaultWeight: '1.5000',
          resourceWeights: [],
        }),
        ResourceGroupPage: () => groups,
      });
    });
  };
  resolve();
  const router = createMemoryRouter(
    [
      { path: '/scheduler', element: 'scheduler' },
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
    {
      initialEntries: [
        '/scheduler',
        `/profiles/${PROFILE_ID}${tab ? `?tab=${tab}` : ''}`,
      ],
      initialIndex: 1,
    },
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <InternationalizationProvider locale={locale}>
        <BAIApp>
          <RouterProvider router={router} />
        </BAIApp>
      </InternationalizationProvider>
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

const retryInput = () =>
  screen.getByRole('spinbutton', { name: 'schedulingProfile.RetryCount' });

describe('editing a scheduling profile', () => {
  beforeEach(() => {
    breakpoint.md = true;
  });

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

  it('blocks cancel and the inputs while saving', async () => {
    const { pending } = renderPage('session');
    const user = await startEditing();
    await user.click(
      screen.getByRole('switch', {
        name: 'schedulingProfile.DefaultPreemptible',
      }),
    );
    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));

    // Astryx keeps a disabled control focusable and marks it with ARIA.
    const controls = [
      screen.getByRole('button', { name: 'button.Cancel' }),
      ...screen.getAllByRole('spinbutton'),
      ...screen.getAllByRole('switch'),
      ...screen.getAllByRole('combobox'),
    ];
    expect(controls).toHaveLength(7);
    for (const control of controls) {
      expect(control).toHaveAttribute('aria-disabled', 'true');
    }
    await user.click(screen.getByRole('button', { name: 'button.Cancel' }));
    expect(
      screen.getByRole('button', { name: 'button.Save' }),
    ).toBeInTheDocument();
  });

  it('keeps the form of another category open on a late answer', async () => {
    const { environment, pending } = renderPage('ordering');
    const user = await startEditing();
    await user.type(retryInput(), '5');
    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));
    const first = pending()[0];

    await user.click(
      screen.getByRole('button', { name: 'schedulingProfile.Placement' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'button.Discard' }),
    );
    await startEditing();
    act(() => {
      environment.mock.resolve(first, MockPayloadGenerator.generate(first));
    });

    await waitFor(() => expect(pending()).toHaveLength(0));
    expect(
      screen.getByRole('button', { name: 'button.Save' }),
    ).toBeInTheDocument();
  });

  it('keeps the input when the screen gets narrow', async () => {
    const { router } = renderPage();
    const user = await startEditing();
    await user.type(retryInput(), '5');
    await user.tab();

    breakpoint.md = false;
    await act(() => router.navigate(router.state.location, { replace: true }));

    expect(retryInput()).toHaveValue('5');
    // One step back still leaves the page, through the leave dialog.
    await act(() => router.navigate(-1));
    await user.click(
      await screen.findByRole('button', { name: 'button.Discard' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/scheduler'),
    );
  });

  it('counts a value still being typed as unsaved', async () => {
    const { router } = renderPage('ordering');
    const user = await startEditing();
    await user.type(retryInput(), '5');

    const unload = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(true);

    await act(() => router.navigate(-1));
    expect(
      await screen.findByText('schedulingProfile.LeaveWithoutSaving'),
    ).toBeInTheDocument();
  });

  it.each([
    ['', 'the button'],
    ['{Enter}', 'Enter and the button'],
  ])('saves a value typed just before %s (%s)', async (key) => {
    const { pending } = renderPage('ordering');
    const user = await startEditing();
    await user.type(retryInput(), `7${key}`);
    await save(user);

    await waitFor(() => expect(pending()).toHaveLength(1));
    expect(pending()[0].request.variables.input).toEqual({
      schedulerSettings: { unknown_key: 1, num_retries_to_skip: 7 },
    });
  });

  const leaveWhileSaving = async () => {
    const view = renderPage('ordering');
    const user = await startEditing();
    await user.type(retryInput(), '5');
    await save(user);
    await waitFor(() => expect(view.pending()).toHaveLength(1));
    await user.click(
      screen.getByRole('button', { name: 'schedulingProfile.Placement' }),
    );
    await screen.findByRole('alertdialog');
    return view;
  };

  it('closes the leave dialog and moves on once the save succeeds', async () => {
    const { environment, router, pending } = await leaveWhileSaving();
    act(() => {
      environment.mock.resolve(
        pending()[0],
        MockPayloadGenerator.generate(pending()[0]),
      );
    });

    await waitFor(() =>
      expect(router.state.location.search).toBe('?tab=placement'),
    );
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
  });

  it('keeps asking when the save is refused', async () => {
    const { environment, router, pending } = await leaveWhileSaving();
    act(() => {
      environment.mock.rejectMostRecentOperation(new Error('refused'));
    });

    await waitFor(() => expect(pending()).toHaveLength(0));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?tab=ordering');
  });

  it('takes focus alone as no change where a comma marks decimals', async () => {
    renderPage('fairShare', undefined, 'de-DE');
    const user = await startEditing();
    const weight = screen.getByRole('spinbutton', {
      name: 'fairShare.DefaultWeight',
    });
    await user.click(weight);
    expect(weight).toHaveValue('1,5');

    const unload = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(false);
  });

  // Both ways Relay reports a refusal that names no input.
  it.each([
    ['with no data', null],
    ['beside the data', {}],
  ])('shows the reason of a refusal sent %s', async (_name, data) => {
    const { environment, pending } = renderPage('fairShare');
    const user = await startEditing();
    const refuse = (message: string) =>
      act(() => {
        const operation = pending()[0];
        environment.mock.resolve(operation, {
          data: data && MockPayloadGenerator.generate(operation).data,
          errors: [{ message }],
        } as never);
      });
    const halfLife = screen.getByRole('spinbutton', {
      name: 'fairShare.HalfLifeDays',
    });
    await user.clear(halfLife);
    await user.type(halfLife, '14');
    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));
    refuse('Permission denied.');

    expect(await screen.findByText('Permission denied.')).toBeInTheDocument();

    await user.clear(halfLife);
    await user.type(halfLife, '21');
    await user.type(screen.getByRole('spinbutton', { name: 'cpu' }), '2');
    await save(user);
    await waitFor(() => expect(pending()).toHaveLength(1));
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
    refuse('Unknown slot.');

    await waitFor(() =>
      expect(translate).toHaveBeenCalledWith(
        'schedulingProfile.ValuesSavedButWeightsFailed',
        { message: 'Unknown slot.' },
      ),
    );
  });

  it('names the first resource groups and counts the rest', async () => {
    renderPage('ordering', {
      items: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
      totalCount: 5,
    });
    await startEditing();

    await waitFor(() =>
      expect(translate).toHaveBeenCalledWith('schedulingProfile.NamesAndMore', {
        names: 'a, b, c',
        count: 2,
      }),
    );
  });
});
