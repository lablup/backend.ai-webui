/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import RBACManagementPage from './RBACManagementPage';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** `roleDetail` carries the role's UUID, on the list or off it. */

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message }) },
}));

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
  useIsLabelableEntityType: () => false,
  BAINameActionCell: ({
    title,
    onTitleClick,
    actions = [],
  }: {
    title: string;
    onTitleClick?: () => void;
    actions?: Array<{
      key: string;
      title: string;
      onClick?: () => void;
      popConfirm?: { onConfirm: () => void };
    }>;
  }) => (
    <>
      <span onClick={onTitleClick}>{title}</span>
      {actions.map((action) => (
        <button
          key={action.key}
          onClick={action.popConfirm?.onConfirm ?? action.onClick}
        >
          {action.title}
        </button>
      ))}
    </>
  ),
}));

vi.mock('../../hooks/useHiddenColumnKeysSetting', () => ({
  useHiddenColumnKeysSetting: () => [[], () => {}],
}));

// The drawer's body and edit form have their own data needs.
vi.mock('./components/RoleDetailDrawerContentV2', () => ({
  default: () => <div>role-detail-body</div>,
}));
vi.mock('./components/RoleFormModal', () => ({ default: () => null }));

const LISTED_ID = '11111111-1111-4111-8111-111111111111';
const UNLISTED_ID = '22222222-2222-4222-8222-222222222222';

const RELAY_ERROR = Object.assign(
  new Error('No data returned for operation `%s`, got error(s): %s'),
  { source: { errors: [{ message: 'server reason' }] } },
);

const FAILURES: Array<[string, Error, string]> = [
  ['the reason the server gave', RELAY_ERROR, 'server reason'],
  ['the network error', new Error('Failed to fetch'), 'Failed to fetch'],
];

const renderPage = (
  searchParams: string,
  {
    unlistedRoleExists = true,
    mutationFailure,
  }: { unlistedRoleExists?: boolean; mutationFailure?: Error } = {},
) => {
  const environment = createMockEnvironment();
  const operations: Array<{ name: string; variables: object }> = [];
  const resolve = () => {
    environment.mock.queueOperationResolver((operation) => {
      operations.push({
        name: operation.request.node.params.name,
        variables: operation.request.variables,
      });
      resolve();
      if (
        mutationFailure &&
        operation.request.node.params.operationKind === 'mutation'
      ) {
        return mutationFailure;
      }
      return MockPayloadGenerator.generate(operation, {
        Query: () => ({
          adminRoles: {
            items: [
              { id: 'g-listed', entityId: LISTED_ID, name: 'listed-role' },
            ],
            totalCount: 1,
          },
          role: unlistedRoleExists ? { id: 'g-unlisted' } : null,
        }),
      });
    });
  };
  resolve();
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <NuqsTestingAdapter
          searchParams={searchParams}
          onUrlUpdate={onUrlUpdate}
          hasMemory
        >
          <Suspense fallback={null}>
            <RBACManagementPage />
          </Suspense>
        </NuqsTestingAdapter>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  const byIdRequests = () =>
    operations.filter((o) => o.name === 'RoleDetailDrawerByEntityIdQuery');
  return { onUrlUpdate, byIdRequests };
};

describe('RBACManagementPage role detail', () => {
  it('opens a listed role from its UUID without reading it again', async () => {
    const { byIdRequests } = renderPage(`?roleDetail=${LISTED_ID}`);

    expect(await screen.findByText('role-detail-body')).toBeInTheDocument();
    expect(byIdRequests()).toEqual([]);
  });

  it('writes the UUID to the URL when a role is picked, and opens it', async () => {
    const { onUrlUpdate } = renderPage('');

    await userEvent.click((await screen.findAllByText('listed-role'))[0]);

    await waitFor(() =>
      expect(
        onUrlUpdate.mock.lastCall?.[0].searchParams.get('roleDetail'),
      ).toBe(LISTED_ID),
    );
    expect(await screen.findByText('role-detail-body')).toBeInTheDocument();
  });

  it('reads and opens a role the list page does not hold', async () => {
    const { byIdRequests } = renderPage(`?roleDetail=${UNLISTED_ID}`);

    expect(await screen.findByText('role-detail-body')).toBeInTheDocument();
    expect(byIdRequests()[0].variables).toEqual({ id: UNLISTED_ID });
  });

  it('shows only the list for a role that cannot be read', async () => {
    const { byIdRequests } = renderPage(`?roleDetail=${UNLISTED_ID}`, {
      unlistedRoleExists: false,
    });

    expect(await screen.findAllByText('listed-role')).not.toHaveLength(0);
    await waitFor(() => expect(byIdRequests()).toHaveLength(1));
    expect(screen.queryByText('role-detail-body')).not.toBeInTheDocument();
  });

  it('asks for nothing when the value is not a UUID', async () => {
    const { byIdRequests } = renderPage('?roleDetail=Um9sZTox');

    expect(await screen.findAllByText('listed-role')).not.toHaveLength(0);
    expect(screen.queryByText('role-detail-body')).not.toBeInTheDocument();
    expect(byIdRequests()).toEqual([]);
  });
});

describe('RBACManagementPage failure messages', () => {
  it.each(FAILURES)('shows %s', async (_label, failure, shown) => {
    renderPage('', { mutationFailure: failure });

    await userEvent.click(
      (await screen.findAllByRole('button', { name: 'rbac.Deactivate' }))[0],
    );

    await waitFor(() => expect(message.error).toHaveBeenCalledWith(shown));
  });
});
