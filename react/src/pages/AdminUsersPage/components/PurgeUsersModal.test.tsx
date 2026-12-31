/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { PurgeUsersModalDeploymentsQuery as PurgeUsersModalDeploymentsQueryType } from '../../../__generated__/PurgeUsersModalDeploymentsQuery.graphql';
import type { PurgeUsersModalTestQuery } from '../../../__generated__/PurgeUsersModalTestQuery.graphql';
import PurgeUsersModal, {
  PurgeUsersModalDeploymentsQuery,
} from './PurgeUsersModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useEffect, useEffectEvent, useState } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
  useQueryLoader,
  useRelayEnvironment,
} from 'react-relay';
import {
  createMockEnvironment,
  type MockEnvironment,
  MockPayloadGenerator,
} from 'relay-test-utils';

/**
 * FR-3990: the two "also delete" options are per-purge choices, so reopening
 * the modal must not carry the previous user's answers over. The opener mounts
 * a new modal on each open (ADR 0053), and so do the harnesses here. `t` is
 * identity-mapped, so the assertions read as i18n keys.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

const useUsers = () => {
  const data = useLazyLoadQuery<PurgeUsersModalTestQuery>(
    graphql`
      query PurgeUsersModalTestQuery {
        adminUsersV2(limit: 1) {
          edges {
            node {
              id
              ...PurgeUsersModalFragment
            }
          }
        }
      }
    `,
    {},
  );
  return (data.adminUsersV2?.edges ?? [])
    .map((edge) => edge?.node)
    .filter((node): node is NonNullable<typeof node> => node != null);
};

const usePurgeQuery = () => {
  const environment = useRelayEnvironment() as unknown as MockEnvironment;
  const [queryRef, loadQuery] =
    useQueryLoader<PurgeUsersModalDeploymentsQueryType>(
      PurgeUsersModalDeploymentsQuery,
    );
  // `loadQuery` reaches the network before the mock environment knows the
  // operation, so it is announced for the queued resolvers.
  const load = useEffectEvent(() => {
    const variables = { userIds: [USER_ID] };
    environment.mock.queuePendingOperation(
      PurgeUsersModalDeploymentsQuery,
      variables,
    );
    loadQuery(variables, { fetchPolicy: 'network-only' });
  });
  useEffect(() => load(), []);
  return queryRef;
};

const Harness: React.FC<{
  open: boolean;
  onOk?: () => void;
  onCancel?: () => void;
}> = ({ open, onOk, onCancel }) => {
  const users = useUsers();
  const queryRef = usePurgeQuery();
  return open && queryRef != null ? (
    <PurgeUsersModal
      usersFrgmt={users}
      queryRef={queryRef}
      onOk={onOk}
      onCancel={onCancel}
    />
  ) : null;
};

// Closes itself on OK / cancel, as AdminUserManagement does.
const SelfClosingHarness: React.FC<{ onOk?: () => void }> = ({ onOk }) => {
  const [open, setOpen] = useState(true);
  return (
    <Harness
      open={open}
      onOk={() => {
        onOk?.();
        setOpen(false);
      }}
      onCancel={() => setOpen(false)}
    />
  );
};

const USER_ID = '00000000-0000-0000-0000-000000000001';
// The announced deployment lookup stays in the list, so only purges count.
const purgeRequests = (environment: MockEnvironment) =>
  environment.mock
    .getAllOperations()
    .filter(
      (operation) =>
        operation.request.node.operation.name === 'PurgeUsersModalBulkMutation',
    );

// `toLocalId` decodes the global id, so it has to be a real one.
const USER_GLOBAL_ID = btoa(`UserV2:${USER_ID}`);

const NO_DEPLOYMENTS = { count: 0, edges: [] };

// The user query, then the deployment lookup.
const queueQueries = (
  environment: MockEnvironment,
  deployments: { count: number; edges: Array<unknown> } | null = NO_DEPLOYMENTS,
) => {
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      UserV2: () => ({
        id: USER_GLOBAL_ID,
        entityId: USER_ID,
        basicInfo: { email: 'purge-target@example.com' },
      }),
    }),
  );
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Query: () => ({ adminDeployments: deployments }),
    }),
  );
};

const renderModal = async (
  deployments?: Parameters<typeof queueQueries>[1],
) => {
  const environment = createMockEnvironment();
  const onOk = vi.fn();
  const onCancel = vi.fn();
  queueQueries(environment, deployments);
  const ui = (open: boolean) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness open={open} onOk={onOk} onCancel={onCancel} />
      </Suspense>
    </RelayEnvironmentProvider>
  );
  const { rerender } = render(ui(true));
  await screen.findByRole('textbox');
  return {
    environment,
    onOk,
    onCancel,
    reopen: async () => {
      rerender(ui(false));
      rerender(ui(true));
    },
  };
};

const optionCheckboxes = () => [
  screen.getByRole('checkbox', {
    name: 'credential.DeleteSharedVirtualFolders',
  }),
  screen.getByRole('checkbox', { name: 'credential.DeleteDeploymentsAsWell' }),
];

const confirmAndSubmit = async (user: ReturnType<typeof userEvent.setup>) => {
  const input = await screen.findByRole('textbox');
  await user.type(input, 'credential.PermanentlyDelete');
  const okButton = screen.getByRole('button', {
    name: 'credential.PermanentlyDelete',
  });
  await waitFor(() => expect(okButton).not.toHaveAttribute('aria-disabled'));
  await user.click(okButton);
};

describe('PurgeUsersModal (FR-3990 / FR-4061)', () => {
  it('starts both purge options unchecked again on every open', async () => {
    const user = userEvent.setup();
    const { reopen } = await renderModal();

    for (const checkbox of optionCheckboxes()) {
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
    }

    await reopen();

    for (const checkbox of optionCheckboxes()) {
      expect(checkbox).not.toBeChecked();
    }
  });

  it('keeps the confirm open under a partial-failure report and closes on dismissal', async () => {
    const user = userEvent.setup();
    const onOk = vi.fn();
    const environment = createMockEnvironment();
    queueQueries(environment);
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <SelfClosingHarness onOk={onOk} />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    await user.type(
      await screen.findByRole('textbox'),
      'credential.PermanentlyDelete',
    );
    await user.click(
      screen.getByRole('button', { name: 'credential.PermanentlyDelete' }),
    );
    // One user purged, one refused: the report opens over the still-open confirm.
    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          BulkPurgeUsersV2Payload: () => ({
            successes: ['u1'],
            failed: [{ userId: 'u2', message: 'boom' }],
          }),
        }),
      );
    });

    expect(await screen.findByText('boom')).toBeInTheDocument();
    expect(onOk).not.toHaveBeenCalled();
    optionCheckboxes();

    // Escape dismisses the topmost dialog only: the report closes, `onOk`
    // closes the confirm, and the wrapper drops the whole component.
    await user.keyboard('{Escape}');
    expect(screen.queryByText('boom')).toBeNull();
    expect(onOk).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole('checkbox', {
        name: 'credential.DeleteSharedVirtualFolders',
      }),
    ).toBeNull();
  });
});

// FR-4008: `successes` + `failed` are documented to answer for every
// requested user exactly once, so an empty `failed` list with a zero count is
// evidence of success, not failure — the modal must still close.
describe('PurgeUsersModal (FR-4008)', () => {
  it('calls onOk when the mutation reports no successes and no failures', async () => {
    const user = userEvent.setup();
    const { environment, onOk } = await renderModal();

    await confirmAndSubmit(user);

    await waitFor(() => {
      expect(purgeRequests(environment)).toHaveLength(1);
    });
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        BulkPurgeUsersV2Payload: () => ({
          successes: [],
          failed: [],
        }),
      }),
    );

    await waitFor(() => expect(onOk).toHaveBeenCalledTimes(1));
  });
});

// The manager's `purgeSharedVfolders: true` keeps the shared folders by moving
// them to the admin, so both options are sent as the inverse of their checkbox.
describe('PurgeUsersModal (#12513)', () => {
  const submittedOptions = async (
    environment: ReturnType<typeof createMockEnvironment>,
  ) => {
    await waitFor(() => {
      expect(purgeRequests(environment)).toHaveLength(1);
    });
    return environment.mock.getMostRecentOperation().request.variables.input
      .options;
  };

  it('keeps shared folders and deployments when both options stay unchecked', async () => {
    const user = userEvent.setup();
    const { environment } = await renderModal();
    expect(
      screen.getByText('credential.DeleteSharedVirtualFoldersHint'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('credential.DeleteDeploymentsAsWellHint'),
    ).toBeInTheDocument();

    await confirmAndSubmit(user);

    expect(await submittedOptions(environment)).toEqual({
      purgeSharedVfolders: true,
      delegateEndpointOwnership: true,
    });
  });

  it('deletes only the shared folders when only that option is checked', async () => {
    const user = userEvent.setup();
    const { environment } = await renderModal();
    const [sharedFolders] = optionCheckboxes();
    await user.click(sharedFolders);

    await confirmAndSubmit(user);

    expect(await submittedOptions(environment)).toEqual({
      purgeSharedVfolders: false,
      delegateEndpointOwnership: true,
    });
  });

  it('deletes only the deployments when only that option is checked', async () => {
    const user = userEvent.setup();
    const { environment } = await renderModal();
    const [, deployments] = optionCheckboxes();
    await user.click(deployments);

    await confirmAndSubmit(user);

    expect(await submittedOptions(environment)).toEqual({
      purgeSharedVfolders: true,
      delegateEndpointOwnership: false,
    });
  });
});

describe('PurgeUsersModal (#12544)', () => {
  it('names the user when only one is deleted', async () => {
    await renderModal();
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'purge-target@example.com',
    );
  });

  const okButton = () =>
    screen.getByRole('button', { name: 'credential.PermanentlyDelete' });
  const typeConfirmText = (user: ReturnType<typeof userEvent.setup>) =>
    user.type(screen.getByRole('textbox'), 'credential.PermanentlyDelete');

  it('asks for a choice while a selected user still has a deployment', async () => {
    const user = userEvent.setup();
    const { environment } = await renderModal({
      count: 1,
      edges: [{ node: { createdUserId: USER_ID } }],
    });
    await typeConfirmText(user);

    const alert = screen.getByText('credential.UsersStillHaveDeployments');
    expect(alert).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('listitem')
        .filter((item) => item.textContent === 'purge-target@example.com'),
    ).toHaveLength(2); // the users to delete, and the warning
    expect(okButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(okButton());
    expect(purgeRequests(environment)).toHaveLength(0);

    await user.click(optionCheckboxes()[1]);
    expect(alert).not.toBeInTheDocument();
    expect(okButton()).not.toHaveAttribute('aria-disabled');
    await user.click(okButton());
    await waitFor(() => expect(purgeRequests(environment)).toHaveLength(1));
  });

  it('asks for a choice when the deployment lookup returns nothing', async () => {
    const user = userEvent.setup();
    await renderModal(null);
    await typeConfirmText(user);

    expect(
      screen.getByText('credential.DeploymentCheckFailed'),
    ).toBeInTheDocument();
    expect(okButton()).toHaveAttribute('aria-disabled', 'true');

    await user.click(optionCheckboxes()[1]);
    expect(okButton()).not.toHaveAttribute('aria-disabled');
  });
});
