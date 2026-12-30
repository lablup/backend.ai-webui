/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import DeploymentDetailPage from './DeploymentDetailPage';
import { deploymentAddressAddButtonQuery } from './components/DeploymentAddressAddButton';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { fetchQuery, RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The addresses tab of the deployment detail page. The cards are stubs. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    isManagerVersionCompatibleWith: () => false,
  }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'me@backend.ai' }, vi.fn()],
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'default' }),
}));
vi.mock('../../hooks/useWebUIMenuItems', () => ({
  getPathFromMenuKey: () => '/start',
  useWebUIMenuItems: () => ({ firstAvailableMenuItem: null }),
}));
vi.mock('./components/DeploymentLogButton', () => ({ default: () => null }));

interface Address {
  fieldId: string;
  url: string | null;
  state: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  targetPort?: number | null;
  failureReason?: string | null;
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
  /** `null` is an ingress the caller may not read. */
  tokenCount?: number | null;
}

const ADDRESSES: Address[] = [
  {
    fieldId: 'address-1',
    url: 'https://qwen3.apps.example.com',
    state: 'APPLIED',
    targetPort: 8000,
  },
  {
    fieldId: 'address-2',
    url: null,
    state: 'FAILED',
    failureReason: 'The group has no domain.',
  },
];

const tabData = (addresses: Address[]) => {
  const page = { totalCount: addresses.length };
  return {
    data: {
      deployment: {
        id: 'deployment-node-id',
        ingressFrontends: {
          ...page,
          items: addresses.map(
            ({ purpose = 'AUTHENTICATED', tokenCount = 0, ...address }) => ({
              targetPort: null,
              failureReason: null,
              ingressGatewayGroupName: 'default-auth',
              ingressGatewayGroupPurpose: purpose,
              ingress:
                tokenCount === null
                  ? null
                  : {
                      id: `ingress-of-${address.fieldId}`,
                      accessTokens: { totalCount: tokenCount },
                    },
              ...address,
            }),
          ),
        },
        all: page,
        settling: {
          totalCount: addresses.filter((address) =>
            ['PENDING', 'RELEASING'].includes(address.state),
          ).length,
        },
      },
    },
  };
};

const PATH = '/project/default/deployments/deployment-0000';

const renderPage = (url = `${PATH}?tab=addresses`) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        id: 'deployment-node-id',
        name: 'my-deployment',
        state: 'READY',
        desiredState: null,
        managedBy: 'MODEL_DEPLOYMENT',
        projectId: 'project-id',
        openToPublic: true,
        url: 'https://endpoint.example',
        currentRevisionId: 'revision-1',
        targetRevisionId: 'revision-1',
        creator: { email: 'me@backend.ai' },
        project: { name: 'vision' },
        runningReplicas: { totalCount: 1 },
        ingressFrontends: { totalCount: 2 },
      }),
    }),
  );
  const router = createBrowserRouter(
    [
      '/project/:projectName/deployments/:deploymentId',
      '/admin/deployments/:deploymentId',
    ].map((path) => ({
      path,
      element: (
        <Suspense fallback={null}>
          <DeploymentDetailPage />
        </Suspense>
      ),
    })),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <BAIApp>
          <RouterProvider router={router} useTransitions={false} />
        </BAIApp>
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  const pending = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name);
  const answer = async (name: string, payload: object | Error) => {
    let operation: OperationDescriptor | undefined;
    await waitFor(() => {
      operation = pending(name)[0];
      expect(operation).toBeDefined();
    });
    await act(async () => {
      if (payload instanceof Error) {
        environment.mock.reject(operation!, payload);
      } else {
        environment.mock.resolve(operation!, payload as never);
      }
    });
  };
  return { environment, pending, answer };
};

const rowOf = (text: string | RegExp) =>
  within(screen.getByRole('row', { name: text }));

describe('DeploymentDetailPage addresses tab', () => {
  it('shows the card title while the table is read', async () => {
    const { pending } = renderPage();

    await waitFor(() =>
      expect(pending('DeploymentAddressTableQuery')).toHaveLength(1),
    );
    expect(
      screen.getByRole('heading', { name: 'ingressGatewayGroup.Addresses' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['with addresses', ADDRESSES],
    ['with no address', []],
  ])('says where access tokens are managed, %s', async (_, addresses) => {
    const { answer } = renderPage();
    await answer('DeploymentAddressTableQuery', tabData(addresses));

    expect(
      screen.getByText('appAddress.AccessTokensOnDetail'),
    ).toBeInTheDocument();
  });

  it('shows every address, with the reason of a failed one', async () => {
    const { answer } = renderPage();
    await answer('DeploymentAddressTableQuery', tabData(ADDRESSES));

    expect(
      rowOf(/qwen3\.apps\.example\.com/).getByText('8000'),
    ).toBeInTheDocument();
    const failed = rowOf(/ingressGatewayGroup\.NoAddress/);
    expect(
      failed.getByText('ingressGatewayGroup.State_FAILED'),
    ).toBeInTheDocument();
    expect(failed.getByText('The group has no domain.')).toBeInTheDocument();
    expect(
      failed.getByText('appAddress.FirstPortOfRevision'),
    ).toBeInTheDocument();
  });

  it.each([
    ['the count', { tokenCount: 2 }, '2'],
    ['zero', { tokenCount: 0 }, '0'],
    ['a dash for a public address', { purpose: 'PUBLIC', tokenCount: 3 }, '-'],
    ['a dash for an unreadable ingress', { tokenCount: null }, '-'],
  ] as const)('shows %s in the token column', async (_, address, shown) => {
    const { answer } = renderPage();
    await answer(
      'DeploymentAddressTableQuery',
      tabData([{ ...ADDRESSES[0], ...address }]),
    );

    const headers = screen
      .getAllByRole('columnheader')
      .map((header) => header.textContent);
    const cells = rowOf(/qwen3\.apps\.example\.com/).getAllByRole('cell');
    expect(cells[headers.indexOf('appAddress.AccessTokens')]).toHaveTextContent(
      shown,
    );
  });

  it.each([PATH, '/admin/deployments/deployment-0000'])(
    'links to the address in the project of the deployment (%s)',
    async (path) => {
      const { answer } = renderPage(`${path}?tab=addresses`);
      await answer('DeploymentAddressTableQuery', tabData(ADDRESSES));

      expect(
        screen.getByRole('link', { name: 'https://qwen3.apps.example.com' }),
      ).toHaveAttribute('href', '/project/vision/app-addresses/address-1');
      expect(
        screen.getByRole('link', { name: 'ingressGatewayGroup.NoAddress' }),
      ).toHaveAttribute('href', '/project/vision/app-addresses/address-2');
    },
  );

  it('goes to the last page when the rows of its page are gone', async () => {
    const { pending, answer } = renderPage(`${PATH}?tab=addresses&current=2`);
    const past = tabData([]);
    past.data.deployment.ingressFrontends.totalCount = 10;
    await answer('DeploymentAddressTableQuery', past);

    await waitFor(() =>
      expect(
        pending('DeploymentAddressTableQuery')[0]?.request.variables.offset,
      ).toBe(0),
    );
    await waitFor(() =>
      expect(window.location.search).not.toContain('current=2'),
    );
  });
});

describe('DeploymentDetailPage addresses polling', () => {
  const advance = (ms: number) =>
    act(() => vi.advanceTimersByTimeAsync(ms) as unknown as Promise<void>);
  const NAME = 'DeploymentAddressTableQuery';
  const PENDING = tabData([{ ...ADDRESSES[0], state: 'PENDING' }]);

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads again while an address is pending, and stops once it is applied', async () => {
    const { pending, answer } = renderPage();
    await answer(NAME, PENDING);
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();

    await advance(5_000);
    await answer(NAME, tabData([ADDRESSES[0]]));
    expect(
      screen.getByText('ingressGatewayGroup.State_APPLIED'),
    ).toBeInTheDocument();

    await advance(10_000);
    expect(pending(NAME)).toHaveLength(0);
  });

  it('reads again after the read of the apps alone fails', async () => {
    const page = renderPage();
    const { pending, answer } = page;
    await answer(NAME, PENDING);
    await answerButton(page);

    await advance(5_000);
    await answer(BUTTON, new Error('offline'));
    await answer(NAME, tabData([ADDRESSES[0]]));

    await advance(5_000);
    expect(pending(NAME)).toHaveLength(1);
    await answer(BUTTON, buttonData({}));
    await answer(NAME, tabData([ADDRESSES[0]]));

    await advance(10_000);
    expect(pending(NAME)).toHaveLength(0);
  });

  it('keeps the table after a failed read and reads again', async () => {
    const { pending, answer } = renderPage();
    await answer(NAME, PENDING);

    await advance(5_000);
    await answer(NAME, new Error('offline'));
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();

    await advance(5_000);
    expect(pending(NAME)).toHaveLength(1);
  });
});

// `null` is the app of the first port of the revision.
const ONE_APP = [{ ingressId: 'ingress-1', targetPort: 8000 }];
const TWO_APPS = [...ONE_APP, { ingressId: 'ingress-2', targetPort: 9000 }];

interface ButtonState {
  /** One item per address of the deployment. */
  apps?: Array<{ ingressId: string; targetPort: number | null }>;
  /** The permissions held on each app, by ingress. */
  held?: Record<string, string[]>;
  state?: string;
}

const buttonData = ({ apps = ONE_APP, state = 'READY' }: ButtonState) => ({
  data: {
    deployment: {
      id: 'deployment-node-id',
      projectId: 'project-id',
      state,
      desiredState: 'ACTIVE',
      ingressFrontends: { items: apps },
    },
  },
});

const groupsData = {
  data: {
    project: {
      id: 'project-node-id',
      usableIngressGatewayGroups: {
        totalCount: 1,
        items: [
          {
            id: 'group-node-id',
            entityId: 'group-id',
            name: 'lab-public',
            purpose: 'PUBLIC',
            network: 'INTERNAL',
            wildcardDomain: 'lab.example.com',
            httpsPorts: [10000],
          },
        ],
      },
    },
  },
};

const BUTTON = 'DeploymentAddressAddButtonQuery';
const PERMISSION = 'DeploymentAddressAddButtonPermissionQuery';
const GROUPS = 'IngressGatewayGroupSelectQuery';
const MUTATION = 'DeploymentAddressAddModalMutation';
const TABLE = 'DeploymentAddressTableQuery';
const addButton = () =>
  screen.queryByRole('button', { name: /appAddress\.AddAddress/ });

/** Answers the two reads of the Add button and gives the items asked. */
const answerButton = async (
  { pending, answer }: ReturnType<typeof renderPage>,
  state: ButtonState = {},
) => {
  await answer(BUTTON, buttonData(state));
  await waitFor(() => expect(pending(PERMISSION)).toHaveLength(1));
  const items: Array<{ scopeType: string; scopeId: string }> =
    pending(PERMISSION)[0].request.variables.items;
  await answer(PERMISSION, {
    data: items.length
      ? {
          myHeldPermissions: {
            items: items.map(({ scopeId }) => ({
              permissions: state.held?.[scopeId] ?? ['READ', 'UPDATE'],
            })),
          },
        }
      : {},
  });
  return items;
};

const openDialog = async (state: ButtonState = {}) => {
  const user = userEvent.setup();
  const page = renderPage();
  await page.answer(TABLE, tabData([ADDRESSES[0]]));
  await answerButton(page, state);
  await user.click(addButton()!);
  const dialog = within(await screen.findByRole('dialog'));
  return { ...page, user, dialog };
};

const openForm = async (name?: string, state?: ButtonState) => {
  const page = await openDialog(state);
  const { user, dialog } = page;
  await page.answer(GROUPS, groupsData);
  await user.click(
    await dialog.findByRole('combobox', {
      name: /ingressGatewayGroup\.IngressGatewayGroup/,
    }),
  );
  await user.click(await screen.findByRole('option', { name: /lab-public/ }));
  if (name) {
    await user.type(
      dialog.getByRole('textbox', { name: 'appAddress.AddressName' }),
      name,
    );
  }
  const submit = async () => {
    await user.click(dialog.getByRole('button', { name: 'button.Add' }));
    let operation: OperationDescriptor | undefined;
    await waitFor(() => {
      operation = page.pending(MUTATION)[0];
      expect(operation).toBeDefined();
    });
    return operation!;
  };
  return { ...page, submit };
};

describe('DeploymentDetailPage adding an address', () => {
  beforeEach(() => {
    // jsdom has no scrollIntoView; the group select scrolls its highlighted row.
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('asks for the permission on each app, and shows no button without one', async () => {
    const page = renderPage();
    await page.answer(TABLE, tabData(ADDRESSES));
    // Two addresses of one app are one item.
    const items = await answerButton(page, {
      apps: [...ONE_APP, ...TWO_APPS],
      held: { 'ingress-1': ['READ'], 'ingress-2': ['READ'] },
    });

    expect(items).toEqual(
      ['ingress-1', 'ingress-2'].map((scopeId) => ({
        scopeType: 'ingress',
        scopeId,
        entityType: 'ingress',
      })),
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(addButton()).not.toBeInTheDocument();
  });

  it.each([
    ['without an address', { apps: [] }, 'appAddress.NoAppToAddTo'],
    [
      'while the deployment stops',
      { state: 'TERMINATING' },
      'deployment.DeploymentStopped',
    ],
  ])('cannot add %s', async (_name, state, reason) => {
    const page = renderPage();
    await page.answer(TABLE, tabData(ADDRESSES));
    await answerButton(page, state);

    // A button with a reason stays focusable, so it is `aria-disabled`.
    expect(addButton()).toHaveAttribute('aria-disabled', 'true');
    expect(addButton()).toHaveAccessibleDescription(reason);
  });

  it('adds to the only app without asking, and reads the addresses again', async () => {
    const { environment, pending, answer, dialog, submit } = await openForm();
    expect(dialog.getByText('appAddress.PublicNotice')).toBeInTheDocument();
    expect(
      dialog.queryByRole('button', { name: /appAddress\.App/ }),
    ).not.toBeInTheDocument();

    const mutation = await submit();
    expect(mutation.request.variables).toEqual({
      ingressId: 'ingress-1',
      input: { ingressGatewayGroupId: 'group-id' },
    });
    await act(async () => {
      environment.mock.resolve(mutation, {
        data: {
          createIngressFrontend: { fieldId: 'address-3', state: 'PENDING' },
        },
      });
    });

    await waitFor(() => expect(pending(BUTTON)).toHaveLength(1));
    await answer(
      TABLE,
      tabData([ADDRESSES[0], { ...ADDRESSES[1], state: 'PENDING' }]),
    );
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();
  });

  it('adds to the app picked of two', async () => {
    const { user, dialog, submit } = await openForm(undefined, {
      apps: TWO_APPS,
    });
    await user.click(dialog.getByRole('button', { name: /appAddress\.App/ }));
    const options = await screen.findAllByRole('option');
    expect(options).toHaveLength(2);
    await user.click(options[1]);

    const mutation = await submit();
    expect(mutation.request.variables).toEqual({
      ingressId: 'ingress-2',
      input: { ingressGatewayGroupId: 'group-id' },
    });
  });

  it('offers only the apps the caller may update', async () => {
    const { dialog, submit } = await openForm(undefined, {
      apps: TWO_APPS,
      held: { 'ingress-1': ['READ'] },
    });
    expect(
      dialog.queryByRole('button', { name: /appAddress\.App/ }),
    ).not.toBeInTheDocument();

    const mutation = await submit();
    expect(mutation.request.variables.ingressId).toBe('ingress-2');
  });

  it.each([
    ['one of them is released', [TWO_APPS[1]]],
    ['all are released', []],
    [
      'another app appears',
      [...TWO_APPS, { ingressId: 'ingress-3', targetPort: 7000 }],
    ],
  ])('keeps the typed name and the picked app when %s', async (_name, next) => {
    const page = await openForm('qwen3-chat', { apps: TWO_APPS });
    const { user, dialog, pending, submit } = page;
    await user.click(dialog.getByRole('button', { name: /appAddress\.App/ }));
    await user.click((await screen.findAllByRole('option'))[0]);

    // The read of a poll; the permissions of the new apps are still read.
    await act(async () => {
      fetchQuery(
        page.environment,
        deploymentAddressAddButtonQuery,
        { deploymentId: 'deployment-0000' },
        { fetchPolicy: 'network-only' },
      ).subscribe({});
    });
    await page.answer(BUTTON, buttonData({ apps: next }));
    await waitFor(() => expect(pending(PERMISSION)).toHaveLength(1));
    const name = () =>
      dialog.getByRole('textbox', { name: 'appAddress.AddressName' });
    expect(name()).toHaveValue('qwen3-chat');

    // The answer takes the update permission away.
    await page.answer(PERMISSION, {
      data: next.length
        ? {
            myHeldPermissions: {
              items: next.map(() => ({ permissions: ['READ'] })),
            },
          }
        : {},
    });
    expect(name()).toHaveValue('qwen3-chat');
    const mutation = await submit();
    expect(mutation.request.variables.ingressId).toBe('ingress-1');
  });

  it('requires the group while the list is still read', async () => {
    const { pending, user, dialog } = await openDialog();
    await waitFor(() => expect(pending(GROUPS)).toHaveLength(1));

    await user.click(dialog.getByRole('button', { name: 'button.Add' }));

    expect(
      await dialog.findByText('data.explorer.ValueRequired'),
    ).toBeInTheDocument();
    expect(pending(MUTATION)).toHaveLength(0);
  });

  it('tells a list it cannot read from an empty one', async () => {
    const { answer, user, dialog } = await openDialog();
    const name = () =>
      dialog.getByRole('textbox', { name: 'appAddress.AddressName' });
    await user.type(name(), 'qwen3-chat');

    await answer(GROUPS, {
      data: { project: null },
      errors: [{ message: 'denied', path: ['project'] }],
    });

    expect(
      await dialog.findByText('appAddress.GroupsUnreadable'),
    ).toBeInTheDocument();
    expect(
      dialog.queryByText('appAddress.NoUsableGroup'),
    ).not.toBeInTheDocument();
    expect(name()).toHaveValue('qwen3-chat');
  });

  it('previews the address of the name', async () => {
    const { dialog } = await openForm('qwen3-chat');

    expect(
      dialog.getByText('https://qwen3-chat.lab.example.com'),
    ).toBeInTheDocument();
  });

  it.each([
    ['subdomain', 'appAddress.NameInUse'],
    ['port', 'appAddress.PortInUse'],
    ['ingressGatewayGroupId', 'appAddress.GroupInUse'],
  ])(
    'shows a taken %s at its field and keeps the dialog',
    async (field, text) => {
      const { environment, dialog, submit } = await openForm('qwen3-chat');

      const mutation = await submit();
      await act(async () => {
        environment.mock.resolve(mutation, {
          data: null,
          errors: [
            {
              message: 'conflict',
              extensions: { errors: [{ field, rule: 'in_use' }] },
            },
          ],
        } as never);
      });

      const error = await dialog.findByText(text);
      const name = dialog.getByRole('textbox', {
        name: 'appAddress.AddressName',
      });
      expect(name).toHaveValue('qwen3-chat');
      // The group field comes before the name field.
      expect(
        !!(
          error.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
      ).toBe(field === 'ingressGatewayGroupId');
    },
  );
});
