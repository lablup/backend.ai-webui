/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../../app-shim';
import AppAddressShareModal from './AppAddressShareModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { MockResolverContext } from 'relay-test-utils/lib/RelayMockPayloadGenerator';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const INGRESS_ID = '00000000-0000-0000-0000-000000000003';
const LISTED_ID = '00000000-0000-0000-0000-000000000006';
const ACCEPTED_ID = '00000000-0000-0000-0000-00000000000a';
const PENDING_ID = '00000000-0000-0000-0000-00000000000b';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) =>
      values ? `${key} ${JSON.stringify(values)}` : key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'me@example.com', uuid: 'me' }],
}));
let projects: Array<{ id: string; name: string; type: string }> = [];
vi.mock('../../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({ accessibleProjects: projects }),
}));

const SHARES = [
  {
    id: 'EntityShare:a',
    entityId: ACCEPTED_ID,
    recipientEntityType: 'user',
    recipientEntityId: LISTED_ID,
    recipientEmail: null,
    recipientEntity: { __typename: 'User', email: 'user01@example.com' },
    permissions: ['UPDATE', 'READ'],
    status: 'ACCEPTED',
  },
  {
    id: 'EntityShare:b',
    entityId: PENDING_ID,
    recipientEntityType: null,
    recipientEntityId: null,
    recipientEmail: 'user03@example.com',
    recipientEntity: null,
    // A share another screen made without a cap.
    permissions: [],
    status: 'PENDING',
  },
];

let totalCount = SHARES.length;

const resolvers = {
  EntitySharePage: () => ({ items: SHARES, totalCount }),
  // The search finds one account; any other address is offered as an invite.
  UserPage: (context: MockResolverContext) => {
    const found = JSON.stringify(context.args ?? {}).includes('listed');
    return {
      totalCount: found ? 1 : 0,
      items: found
        ? [
            {
              id: btoa(`User:${LISTED_ID}`),
              entityId: LISTED_ID,
              email: 'listed@example.com',
            },
          ]
        : [],
    };
  },
};

const resolveQueries = async (environment: RelayMockEnvironment) => {
  await act(async () => {
    for (const operation of environment.mock.getAllOperations()) {
      if (operation.request.node.params.operationKind === 'query') {
        environment.mock.resolve(
          operation,
          MockPayloadGenerator.generate(operation, resolvers),
        );
      }
    }
  });
};

const findOperation = async (
  environment: RelayMockEnvironment,
  name: string,
) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);
    expect(operation).toBeDefined();
  });
  return operation!;
};

const operationNames = (environment: RelayMockEnvironment) =>
  environment.mock
    .getAllOperations()
    .map((operation) => operation.request.node.params.name);

/** The server's answer to a refused or failed read of a non-null root field. */
const fail = async (
  environment: RelayMockEnvironment,
  operation: OperationDescriptor,
) => {
  await act(async () => {
    environment.mock.resolve(operation, {
      data: null,
      errors: [{ message: 'no' }],
    } as unknown as Parameters<typeof environment.mock.resolve>[1]);
  });
};

const answerShare = async (
  environment: RelayMockEnvironment,
  updatedAt = '2026-01-01T00:00:00Z',
) => {
  const mutation = await findOperation(
    environment,
    'AppAddressShareFormMutation',
  );
  await act(async () => {
    environment.mock.resolve(
      mutation,
      MockPayloadGenerator.generate(mutation, {
        EntityShare: () => ({
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt,
        }),
      }),
    );
  });
  return mutation.request.variables.input;
};

const h = { hidden: true } as const;

type ModalProps = Partial<React.ComponentProps<typeof AppAddressShareModal>>;

const show = (environment: RelayMockEnvironment, props: ModalProps = {}) =>
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIApp>
        <Suspense fallback={null}>
          <AppAddressShareModal
            open
            ingressId={INGRESS_ID}
            appLabel="qwen3, 8000"
            projectId="own-project"
            canReadShares
            canWithdrawShares
            onRequestClose={() => {}}
            {...props}
          />
        </Suspense>
      </BAIApp>
    </RelayEnvironmentProvider>,
  );

const renderModal = async (props: ModalProps = {}) => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  show(environment, props);
  const list = await findOperation(environment, 'AppAddressShareListQuery');
  return { environment, user, list };
};

const pickEmail = async (
  { environment, user }: Awaited<ReturnType<typeof renderModal>>,
  typed: string,
) => {
  await user.click(screen.getByText('data.folders.SearchUser'));
  await resolveQueries(environment);
  const searchBox = screen
    .getAllByRole('combobox', h)
    .find((el) => el.tagName === 'INPUT');
  await user.type(searchBox!, typed);
  const option = await waitFor(
    () => {
      for (const operation of environment.mock.getAllOperations()) {
        environment.mock.resolve(
          operation,
          MockPayloadGenerator.generate(operation, resolvers),
        );
      }
      return screen.getByRole('option', { name: new RegExp(typed), ...h });
    },
    { timeout: 3000 },
  );
  await user.click(option);
};

const pickAccess = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.click(
    screen.getByRole('combobox', { name: 'data.folders.SharePermission' }),
  );
  await user.click(screen.getByRole('option', { name, ...h }));
};

const invite = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'data.folders.Invite' }));

const READ = 'comp:BAIEntitySharePermissionSelector.Read';
const UPDATE = 'comp:BAIEntitySharePermissionSelector.Update';

describe('AppAddressShareModal', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  beforeEach(() => {
    totalCount = SHARES.length;
    projects = [
      { id: 'own-project', name: 'own-team', type: 'GENERAL' },
      { id: 'other-project', name: 'other-team', type: 'GENERAL' },
      { id: 'model-store', name: 'model-store', type: 'MODEL_STORE' },
    ];
  });

  it('lists the open shares of the ingress', async () => {
    const { environment, list } = await renderModal();
    await resolveQueries(environment);

    expect(list.request.variables).toEqual({ ingressId: INGRESS_ID });
    const accepted = (await screen.findByText('user01@example.com')).closest(
      'tr',
    )!;
    expect(accepted).toHaveTextContent(`${READ}, ${UPDATE}`);
    expect(accepted).toHaveTextContent('data.invitation.Accepted');
    const pending = screen.getByText('user03@example.com').closest('tr')!;
    // An empty list is named as every permission.
    expect(pending).toHaveTextContent(
      'comp:BAIEntitySharePermissionSelector.Create',
    );
    expect(pending).toHaveTextContent(
      'comp:BAIEntitySharePermissionSelector.HardDelete',
    );
    expect(pending).toHaveTextContent('data.invitation.Pending');
    expect(screen.getByText('qwen3, 8000')).toBeInTheDocument();
    expect(screen.queryByText(/ShareListTruncated/)).not.toBeInTheDocument();
  });

  it('says so when the list is cut', async () => {
    totalCount = 130;
    const { environment } = await renderModal();
    await resolveQueries(environment);

    expect(
      await screen.findByText(
        'appAddress.ShareListTruncated {"shown":2,"total":130}',
      ),
    ).toBeInTheDocument();
  });

  it.each([
    ['listed@example.com', { userId: LISTED_ID }],
    ['noaccount@example.com', { email: 'noaccount@example.com' }],
  ])('invites %s with read and update', async (typed, recipient) => {
    const page = await renderModal();
    await resolveQueries(page.environment);
    await pickEmail(page, typed);
    await invite(page.user);

    expect(await answerShare(page.environment)).toEqual({
      targetEntityType: 'ingress',
      targetEntityId: INGRESS_ID,
      recipient,
      permissions: ['READ', 'UPDATE'],
    });
    expect(
      await screen.findByText('data.invitation.Invited'),
    ).toBeInTheDocument();
    // The list is read again.
    expect(
      await findOperation(page.environment, 'AppAddressShareListQuery'),
    ).toBeDefined();
  });

  it('invites a project with read alone, and says a standing share changed', async () => {
    const { environment, user } = await renderModal();
    await resolveQueries(environment);
    await user.click(screen.getByText('data.folders.ShareWithProject'));
    expect(
      screen.getByText('appAddress.ShareProjectNotice'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'general.Project' }));
    // Neither the app's own project nor the model store.
    expect(screen.queryByRole('option', { name: 'own-team', ...h })).toBeNull();
    expect(
      screen.queryByRole('option', { name: 'model-store', ...h }),
    ).toBeNull();
    await user.click(screen.getByRole('option', { name: 'other-team', ...h }));
    await pickAccess(user, READ);
    await invite(user);

    expect(await answerShare(environment, '2026-02-01T00:00:00Z')).toEqual({
      targetEntityType: 'ingress',
      targetEntityId: INGRESS_ID,
      recipient: { projectId: 'other-project' },
      permissions: ['READ'],
    });
    expect(
      await screen.findByText(
        `appAddress.SharePermissionChanged {"permissions":"${READ}"}`,
      ),
    ).toBeInTheDocument();
  });

  it("does not invite the caller's own address", async () => {
    const page = await renderModal();
    await resolveQueries(page.environment);
    await pickEmail(page, 'me@example.com');
    await invite(page.user);

    expect(
      await screen.findByText('appAddress.CannotShareWithSelf'),
    ).toBeInTheDocument();
    expect(
      page.environment.mock
        .getAllOperations()
        .map((op) => op.request.node.params.name),
    ).not.toContain('AppAddressShareFormMutation');
  });

  it('shows why the server refused, keeping the input', async () => {
    const page = await renderModal();
    await resolveQueries(page.environment);
    await pickEmail(page, 'noaccount@example.com');
    await invite(page.user);
    const mutation = await findOperation(
      page.environment,
      'AppAddressShareFormMutation',
    );
    await act(async () => {
      page.environment.mock.reject(
        mutation,
        new Error('the deletion of the ingress is wanted'),
      );
    });

    expect(
      await screen.findByText(/the deletion of the ingress is wanted/),
    ).toBeInTheDocument();
    expect(screen.getAllByText('noaccount@example.com').length).toBeGreaterThan(
      0,
    );
  });

  it.each([
    [
      'user03@example.com',
      'data.folders.CancelInvitation',
      'AppAddressShareListCancelMutation',
      PENDING_ID,
    ],
    [
      'user01@example.com',
      'appAddress.Revoke',
      'AppAddressShareListRevokeMutation',
      ACCEPTED_ID,
    ],
  ])(
    'withdraws the share of %s after a confirmation',
    async (name, button, mutationName, id) => {
      const { environment, user } = await renderModal();
      await resolveQueries(environment);
      const row = (await screen.findByText(name)).closest('tr')!;
      await user.click(within(row).getByRole('button', { name: button }));
      await user.click(
        await screen.findByRole('button', { name: 'button.Confirm' }),
      );
      const mutation = await findOperation(environment, mutationName);
      expect(mutation.request.variables).toEqual({ id });
      await act(async () => {
        environment.mock.resolve(
          mutation,
          MockPayloadGenerator.generate(mutation),
        );
      });

      expect(
        await findOperation(environment, 'AppAddressShareListQuery'),
      ).toBeDefined();
    },
  );

  it('reads no list without the read of the shares, and still invites', async () => {
    const environment = createMockEnvironment();
    show(environment, { canReadShares: false });

    expect(
      await screen.findByText('appAddress.ShareListDenied'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'data.folders.Invite' }),
    ).toBeInTheDocument();
    expect(operationNames(environment)).not.toContain(
      'AppAddressShareListQuery',
    );
  });

  it('keeps a failed list inside the dialog', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment, list } = await renderModal();
    await fail(environment, list);

    expect(await screen.findByText('errorBoundary.Title')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'data.folders.Invite' }),
    ).toBeInTheDocument();
  });

  it('has no withdraw button without the delete of the shares', async () => {
    const { environment } = await renderModal({ canWithdrawShares: false });
    await resolveQueries(environment);

    await screen.findByText('user01@example.com');
    expect(
      screen.queryByRole('button', { name: 'appAddress.Revoke' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'data.folders.CancelInvitation' }),
    ).not.toBeInTheDocument();
  });

  it("searches the users of at most 100 projects, the app's first", async () => {
    projects = Array.from({ length: 101 }, (_, index) => ({
      id: `project-${index}`,
      name: `team-${index}`,
      type: 'GENERAL',
    }));
    const { environment, user } = await renderModal();
    await resolveQueries(environment);
    await user.click(screen.getByText('data.folders.SearchUser'));

    const search = await findOperation(
      environment,
      'BAIScopedUserSelectPaginatedQuery',
    );
    const { projectIds } = search.request.variables.scope;
    expect(projectIds).toHaveLength(100);
    expect(projectIds[0]).toBe('own-project');
  });

  it('takes a typed address alone when there is no project to search', async () => {
    projects = [];
    const { environment, user } = await renderModal({ projectId: undefined });
    await resolveQueries(environment);
    const input = screen.getByRole('textbox', { name: 'general.E-Mail' });
    await user.type(input, 'not-an-address');
    await invite(user);
    expect(await screen.findByText('data.InvalidEmail')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'noaccount@example.com');
    await invite(user);

    expect((await answerShare(environment)).recipient).toEqual({
      email: 'noaccount@example.com',
    });
    expect(
      operationNames(environment).filter((name) =>
        name.startsWith('BAIScopedUserSelect'),
      ),
    ).toEqual([]);
  });

  it('keeps the dialog when the user search fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { environment, user } = await renderModal();
    await resolveQueries(environment);
    await user.click(screen.getByText('data.folders.SearchUser'));
    await fail(
      environment,
      await findOperation(environment, 'BAIScopedUserSelectPaginatedQuery'),
    );

    expect(
      await screen.findByText('appAddress.UserSearchFailed'),
    ).toBeInTheDocument();
    expect(screen.getByText('qwen3, 8000')).toBeInTheDocument();
    expect(screen.getByText('user01@example.com')).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'data.folders.SharePermission' }),
    ).toBeInTheDocument();
    await user.type(
      screen.getByRole('textbox', { name: 'general.E-Mail' }),
      'noaccount@example.com',
    );
    await invite(user);
    expect((await answerShare(environment)).recipient).toEqual({
      email: 'noaccount@example.com',
    });
  });
});
