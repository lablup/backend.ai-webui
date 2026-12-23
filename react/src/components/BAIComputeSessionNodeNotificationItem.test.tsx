/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { BAIComputeSessionNodeNotificationItemTestQuery } from '../__generated__/BAIComputeSessionNodeNotificationItemTestQuery.graphql';
import BAIComputeSessionNodeNotificationItem from './BAIComputeSessionNodeNotificationItem';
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
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { closeNotification } = vi.hoisted(() => ({
  closeNotification: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-1', name: 'default' }),
}));
vi.mock('../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({ closeNotification }),
}));
vi.mock('../hooks/useSessionStatusPolling', () => ({
  useSessionStatusPolling: () => {},
}));
vi.mock('./ComputeSessionNodeItems/SessionActionButtons', () => ({
  default: () => null,
}));
vi.mock('./ComputeSessionNodeItems/SessionStatusBadge', () => ({
  default: () => null,
}));

const SESSION_ID = '44444444-4444-4444-8444-444444444444';

const Item = () => {
  const data = useLazyLoadQuery<BAIComputeSessionNodeNotificationItemTestQuery>(
    graphql`
      query BAIComputeSessionNodeNotificationItemTestQuery($id: UUID!)
      @relay_test_operation {
        session(id: $id) {
          ...BAIComputeSessionNodeNotificationItemFragment
        }
      }
    `,
    { id: SESSION_ID },
  );
  return (
    <BAIComputeSessionNodeNotificationItem
      notification={{ key: 'n1', extraData: null }}
      sessionFrgmt={data.session ?? null}
    />
  );
};

describe('BAIComputeSessionNodeNotificationItem', () => {
  it('goes to the session page from the name and closes the notification', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Session: () => ({ entityId: SESSION_ID, name: 'started-one' }),
      }),
    );
    const router = createMemoryRouter(
      [
        {
          path: '/project/:projectName/data',
          handle: { scope: 'project' },
          element: (
            <Suspense fallback={null}>
              <Item />
            </Suspense>
          ),
        },
        { path: '*', element: <div>session page</div> },
      ],
      { initialEntries: ['/project/default/data'] },
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <QueryClientProvider client={new QueryClient()}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </RelayEnvironmentProvider>,
    );

    await userEvent.click(
      await screen.findByRole('link', { name: 'started-one' }),
    );

    expect(router.state.location.pathname).toBe(
      `/project/default/session/${SESSION_ID}`,
    );
    expect(closeNotification).toHaveBeenCalledWith('n1');
  });
});
