/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import PendingSessionNodeList from './PendingSessionNodeList';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The session rows of the list: a row opens the drawer, the name the page. */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: () => null,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ _config: {}, supports: () => true }),
}));
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => 'superadmin',
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me' }, vi.fn()],
  useCurrentUserRole: () => 'superadmin',
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: {},
    resourceSlotsInRG: {},
    deviceMetadata: {},
  }),
}));
vi.mock('../../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));

const SESSION_ID = '33333333-3333-4333-8333-333333333333';
const GROUP_ID = '11111111-1111-4111-8111-111111111111';

const renderList = async () => {
  const environment = createMockEnvironment();
  const router = createMemoryRouter(
    [
      {
        path: '/admin/session',
        handle: { scope: 'admin' },
        element: (
          <NuqsTestingAdapter>
            <Suspense fallback={null}>
              <PendingSessionNodeList />
            </Suspense>
          </NuqsTestingAdapter>
        ),
      },
      { path: '*', element: <div>session page</div> },
    ],
    { initialEntries: ['/admin/session'] },
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider router={router} />
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        adminResourceGroups: {
          items: [{ id: 'alpha', entityId: GROUP_ID, name: 'alpha' }],
        },
      },
    });
  });
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        SessionPage: () => ({
          totalCount: 1,
          items: [
            {
              id: btoa(`Session:${SESSION_ID}`),
              entityId: SESSION_ID,
              name: 'pending-one',
              state: 'PENDING',
              tag: null,
              createdAt: '2026-07-29T00:00:00Z',
              resourceAllocation: { requested: [], used: [] },
              dependencies: [],
            },
          ],
        }),
      }),
    );
  });
  await screen.findByRole('link', { name: 'pending-one' });
  return router;
};

const row = () =>
  screen.getByRole('link', { name: 'pending-one' }).closest('tr')!;
const openedDrawer = (search: string) =>
  new URLSearchParams(search).get('sessionDetail');

describe('session list row and name', () => {
  it('opens the drawer on a click on the row', async () => {
    const router = await renderList();

    await userEvent.click(row().querySelectorAll('td')[2]);

    expect(router.state.location.pathname).toBe('/admin/session');
    expect(openedDrawer(router.state.location.search)).toBe(SESSION_ID);
  });

  it('opens the drawer with Enter on the focused row', async () => {
    const router = await renderList();

    act(() => row().focus());
    await userEvent.keyboard('{Enter}');

    expect(openedDrawer(router.state.location.search)).toBe(SESSION_ID);
  });

  it('goes to the session page of the console from the name', async () => {
    const router = await renderList();
    const link = screen.getByRole('link', { name: 'pending-one' });
    expect(link).toHaveAttribute('href', `/admin/session/${SESSION_ID}`);

    await userEvent.click(link);

    expect(router.state.location.pathname).toBe(`/admin/session/${SESSION_ID}`);
    expect(openedDrawer(router.state.location.search)).toBeNull();
  });

  it('leaves the drawer closed on the row actions and the checkbox cell', async () => {
    const router = await renderList();

    await userEvent.click(
      screen.getByRole('button', {
        name: 'comp:BAINameActionCell.MoreActions',
      }),
    );
    // The checkbox cell, around the box itself.
    await userEvent.click(row().querySelectorAll('td')[0]);

    expect(openedDrawer(router.state.location.search)).toBeNull();
  });
});
