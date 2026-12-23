/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ProjectAdminSessionPage from './ProjectAdminSessionPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The session rows of the list: a row opens the drawer, the name the page. */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  Trans: () => null,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ _config: {}, supports: () => true }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me' }, vi.fn()],
  useCurrentUserRole: () => 'admin',
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));
vi.mock('../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('../../hooks/useSessionStatusPolling', () => ({
  useSessionStatusPolling: () => {},
}));
vi.mock('../../components/AutoUpdateFetchKeyButton', () => ({
  default: () => null,
}));
vi.mock('../../components/SessionDetailAndContainerLogOpenerLegacy', () => ({
  default: () => null,
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
}));
const SESSION_ID = '33333333-3333-4333-8333-333333333333';
const LIST_PATH = '/project/default/admin/session';

const renderList = async () => {
  const environment = createMockEnvironment();
  const router = createMemoryRouter(
    [
      {
        path: '/project/:projectName/admin/session',
        handle: { scope: 'projectAdmin' },
        element: (
          <NuqsTestingAdapter>
            <ProjectAdminSessionPage />
          </NuqsTestingAdapter>
        ),
      },
      { path: '*', element: <div>session page</div> },
    ],
    { initialEntries: [LIST_PATH] },
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        SessionPage: () => ({
          totalCount: 1,
          items: [
            {
              id: btoa(`Session:${SESSION_ID}`),
              entityId: SESSION_ID,
              name: 'train-one',
              state: 'RUNNING',
              tag: null,
              createdAt: '2026-07-29T00:00:00Z',
              resourceAllocation: { requested: [], used: [] },
            },
          ],
        }),
      }),
    );
  });
  await screen.findByRole('link', { name: 'train-one' });
  return router;
};

const row = () =>
  screen.getByRole('link', { name: 'train-one' }).closest('tr')!;
const openedDrawer = (search: string) =>
  new URLSearchParams(search).get('sessionDetail');

describe('project admin session list row and name', () => {
  it('opens the drawer on a click on the row', async () => {
    const router = await renderList();

    await userEvent.click(row().querySelectorAll('td')[3]);

    expect(router.state.location.pathname).toBe(LIST_PATH);
    expect(openedDrawer(router.state.location.search)).toBe(SESSION_ID);
  });

  it('goes to the project admin session page from the name', async () => {
    const router = await renderList();
    const link = screen.getByRole('link', { name: 'train-one' });
    expect(link).toHaveAttribute('href', `${LIST_PATH}/${SESSION_ID}`);

    await userEvent.click(link);

    expect(router.state.location.pathname).toBe(`${LIST_PATH}/${SESSION_ID}`);
  });

  it('leaves the drawer closed on the checkbox cell', async () => {
    const router = await renderList();

    await userEvent.click(row().querySelectorAll('td')[0]);

    expect(openedDrawer(router.state.location.search)).toBeNull();
  });
});
