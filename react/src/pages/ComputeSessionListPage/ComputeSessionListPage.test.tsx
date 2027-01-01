/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ComputeSessionListPage from './ComputeSessionListPage';
import '@testing-library/jest-dom';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: () => null,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ _config: {}, supports: () => true }),
}));
vi.mock('../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => 'superadmin',
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me' }, vi.fn()],
  useCurrentUserRole: () => 'superadmin',
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: {},
    resourceSlotsInRG: {},
    deviceMetadata: {},
  }),
}));
vi.mock('../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('../../hooks/useCSVExport', () => ({
  useCSVExport: () => ({ supportedFields: [], exportCSV: vi.fn() }),
}));
vi.mock('../../hooks/useSessionStatusPolling', () => ({
  useSessionStatusPolling: () => {},
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));
vi.mock('./components/ConfigurableResourceCard', () => ({
  default: () => null,
}));
vi.mock('../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));
vi.mock(
  '../../components/ComputeSessionNodeItems/TerminateSessionModal',
  () => ({ default: () => null }),
);

const session = (name: string, state: string, desiredState: string) => ({
  id: btoa(`Session:${name}`),
  entityId: name,
  name,
  state,
  desiredState,
  createdAt: '2026-07-29T00:00:00Z',
  resourceAllocation: { requested: [], used: [] },
  dependencies: [],
});

const renderList = async () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '*',
            element: (
              <NuqsTestingAdapter>
                <Suspense fallback={null}>
                  <ComputeSessionListPage />
                </Suspense>
              </NuqsTestingAdapter>
            ),
          },
        ])}
      />
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        SessionPage: () => ({
          totalCount: 4,
          items: [
            session('running', 'RUNNING', 'RUNNING'),
            session('requested', 'RUNNING', 'TERMINATED'),
            session('terminating', 'TERMINATING', 'TERMINATED'),
            session('ended', 'TERMINATED', 'TERMINATED'),
          ],
        }),
      }),
    );
  });
  await screen.findByRole('link', { name: 'running' });
  return environment;
};

const row = (name: string) => screen.getByRole('link', { name }).closest('tr')!;

const terminateAction = async (name: string) => {
  await userEvent.click(
    within(row(name)).getByRole('button', {
      name: 'comp:BAINameActionCell.MoreActions',
    }),
  );
  return screen.findByRole('menuitem', { name: 'session.TerminateSession' });
};

describe('ComputeSessionListPage termination', () => {
  it('selects every session that has not ended', async () => {
    await renderList();

    const checkbox = (name: string) => within(row(name)).getByRole('checkbox');
    expect(checkbox('running')).not.toHaveAttribute('aria-disabled', 'true');
    expect(checkbox('requested')).not.toHaveAttribute('aria-disabled', 'true');
    expect(checkbox('terminating')).not.toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(checkbox('ended')).toHaveAttribute('aria-disabled', 'true');
  });

  it('lets a picked row be unchecked once it ends', async () => {
    const environment = await renderList();
    const checkbox = (name: string) => within(row(name)).getByRole('checkbox');

    await userEvent.click(checkbox('running'));
    act(() => {
      environment.commitUpdate((store) => {
        store.get(btoa('Session:running'))?.setValue('TERMINATED', 'state');
      });
    });

    expect(checkbox('running')).toBeChecked();
    expect(checkbox('running')).not.toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(checkbox('running'));
    expect(checkbox('running')).not.toBeChecked();
    expect(checkbox('running')).toHaveAttribute('aria-disabled', 'true');
  });

  it('selects no ended row with select all', async () => {
    await renderList();
    const checkbox = (name: string) => within(row(name)).getByRole('checkbox');

    await userEvent.click(screen.getAllByRole('checkbox')[0]);

    expect(checkbox('running')).toBeChecked();
    expect(checkbox('requested')).toBeChecked();
    expect(checkbox('terminating')).toBeChecked();
    expect(checkbox('ended')).not.toBeChecked();
  });

  it('offers the row action on a running session', async () => {
    await renderList();

    expect(await terminateAction('running')).not.toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it.each(['requested', 'terminating'])(
    'offers the row action on a %s session',
    async (name) => {
      await renderList();

      expect(await terminateAction(name)).not.toHaveAttribute(
        'aria-disabled',
        'true',
      );
    },
  );

  it('disables the row action on an ended session', async () => {
    await renderList();

    expect(await terminateAction('ended')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
