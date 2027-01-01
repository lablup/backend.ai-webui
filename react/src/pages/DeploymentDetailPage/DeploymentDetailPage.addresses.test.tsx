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
vi.mock('./components/DeploymentUsageTrendCard', () => ({
  default: () => null,
}));

interface Address {
  fieldId: string;
  url: string | null;
  state: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  targetPort?: number | null;
  failureReason?: string | null;
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
  /** `null` is an ingress the caller may not read. */
  tokenCount?: number | null;
  previousAddress?: {
    ingressGatewayGroupName: string;
    ingressGatewayGroupPurpose: 'PUBLIC' | 'AUTHENTICATED';
  } | null;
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
              previousAddress: null,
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

const deploymentResolvers = (overrides: object) => ({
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
    addresses: { items: [] },
    ...overrides,
  }),
});

const renderPage = (url = `${PATH}?tab=addresses`, deployment: object = {}) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, deploymentResolvers(deployment)),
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

  const MOVING: Address = {
    ...ADDRESSES[0],
    state: 'PENDING',
    tokenCount: 2,
    previousAddress: {
      ingressGatewayGroupName: 'old-auth',
      ingressGatewayGroupPurpose: 'AUTHENTICATED',
    },
  };
  const cellsOf = (row: HTMLElement) => {
    const headers = screen
      .getAllByRole('columnheader')
      .map((header) => header.textContent);
    const cells = within(row).getAllByRole('cell');
    // A sortable header also carries the name of its sort button.
    return (title: string) =>
      cells[headers.findIndex((header) => header?.includes(title))];
  };
  const bodyRows = () => screen.getAllByRole('row').slice(1);

  it.each([
    ['PENDING', 'appAddress.PreviousAddressUntilApplied'],
    ['FAILED', 'appAddress.PreviousAddressKept'],
  ] as const)(
    'shows an address being replaced on two lines while %s',
    async (state, note) => {
      const { answer } = renderPage(`${PATH}?tab=addresses`);
      await answer(
        'DeploymentAddressTableQuery',
        tabData([{ ...MOVING, state, failureReason: 'no gateway' }]),
      );

      const [previous, next] = bodyRows().map(cellsOf);
      expect(bodyRows()).toHaveLength(2);
      expect(previous('ingressGatewayGroup.Address')).toHaveTextContent(
        `https://qwen3.apps.example.com${note}`,
      );
      expect(
        previous('ingressGatewayGroup.IngressGatewayGroup'),
      ).toHaveTextContent('old-auth');
      expect(previous('ingressGatewayGroup.Status')).toHaveTextContent(/^-$/);
      expect(previous('appAddress.AccessTokens')).toHaveTextContent('2');
      expect(next('ingressGatewayGroup.Address')).toHaveTextContent(
        '-appAddress.ReplacesAddressAbove',
      );
      expect(next('ingressGatewayGroup.IngressGatewayGroup')).toHaveTextContent(
        'default-auth',
      );
      expect(next('ingressGatewayGroup.Status')).toHaveTextContent(
        state === 'FAILED'
          ? 'ingressGatewayGroup.State_FAILEDno gateway'
          : 'ingressGatewayGroup.State_PENDING',
      );
      expect(next('appAddress.AccessTokens')).toBeEmptyDOMElement();
      expect(screen.getAllByRole('link', { name: /qwen3/ })).toHaveLength(1);
    },
  );

  it('shows a releasing address on one line, as the open one', async () => {
    const { answer } = renderPage(`${PATH}?tab=addresses`);
    await answer(
      'DeploymentAddressTableQuery',
      tabData([
        {
          ...MOVING,
          state: 'RELEASING',
          purpose: 'PUBLIC',
        },
      ]),
    );

    expect(bodyRows()).toHaveLength(1);
    const cell = cellsOf(bodyRows()[0]);
    expect(cell('ingressGatewayGroup.Address')).toHaveTextContent(
      /^https:\/\/qwen3\.apps\.example\.com$/,
    );
    expect(cell('ingressGatewayGroup.IngressGatewayGroup')).toHaveTextContent(
      'old-auth',
    );
    expect(cell('appAddress.Access')).toHaveTextContent(
      'ingressGatewayGroup.Authenticated',
    );
    expect(cell('ingressGatewayGroup.Status')).toHaveTextContent(
      'ingressGatewayGroup.State_RELEASING',
    );
    expect(cell('appAddress.AccessTokens')).toHaveTextContent('2');
  });

  it('keeps every address of a full page with one being replaced', async () => {
    const { answer } = renderPage(`${PATH}?tab=addresses`);
    const others = Array.from({ length: 9 }, (_, i) => ({
      ...ADDRESSES[0],
      fieldId: `other-${i}`,
      url: `https://other-${i}.example.com`,
    }));
    await answer('DeploymentAddressTableQuery', tabData([MOVING, ...others]));

    expect(bodyRows()).toHaveLength(11);
    // The count is of the addresses, not of the lines.
    expect(screen.getByText('1–10 of 10')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'https://other-8.example.com' }),
    ).toBeInTheDocument();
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

type Port = [port: number, protocol: string];
const PORTS: Port[] = [
  [8000, 'HTTP'],
  [9000, 'PREOPEN'],
  [7000, 'TCP'],
];
const ONE_PORT: Port[] = [[8000, 'HTTP']];

interface ButtonState {
  /** One item per address of the deployment. */
  apps?: Array<{ ingressId: string; targetPort: number | null }>;
  /** The apps the search gives: those the caller may read. */
  ingresses?: ButtonState['apps'];
  /** Ports of the current and of the target revision; `null` is none. */
  current?: Port[] | null;
  target?: Port[] | null;
  /** The permissions held, by scope. */
  held?: Record<string, string[]>;
  state?: string;
}

const revision = (id: string, ports: Port[] | null) =>
  ports && {
    id,
    ports: ports.map(([port, protocol]) => ({ port, protocol })),
  };

const buttonData = ({
  apps = ONE_APP,
  ingresses = apps,
  current = PORTS,
  target = current,
  state = 'READY',
}: ButtonState) => ({
  data: {
    deployment: {
      id: 'deployment-node-id',
      projectId: 'project-id',
      state,
      desiredState: 'ACTIVE',
      currentRevision: revision('revision-1', current),
      targetRevision: revision(
        target === current ? 'revision-1' : 'revision-2',
        target,
      ),
      ingresses: {
        items: ingresses.map(({ ingressId, targetPort }) => ({
          id: `node-of-${ingressId}`,
          entityId: ingressId,
          targetPort,
        })),
      },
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
const CREATE_APP = 'DeploymentAddressAddModalCreateAppMutation';
const TABLE = 'DeploymentAddressTableQuery';
const addButton = () =>
  screen.queryByRole('button', { name: /appAddress\.AddAddress/ });

const DEPLOYMENT = 'deployment-0000';
const HELD: Record<string, string[]> = {
  [DEPLOYMENT]: ['READ', 'UPDATE'],
  'project-id': ['CREATE'],
};

const permissionData = (
  items: Array<{ scopeId: string }>,
  held: Record<string, string[]> = {},
) => ({
  data: {
    myHeldPermissions: {
      items: items.map(({ scopeId }) => ({
        permissions: held[scopeId] ?? HELD[scopeId] ?? ['READ', 'UPDATE'],
      })),
    },
  },
});

/** Answers the two reads of the Add button and gives the items asked. */
const answerButton = async (
  { pending, answer }: ReturnType<typeof renderPage>,
  state: ButtonState = {},
) => {
  await answer(BUTTON, buttonData(state));
  await waitFor(() => expect(pending(PERMISSION)).toHaveLength(1));
  const items: Array<{ scopeType: string; scopeId: string }> =
    pending(PERMISSION)[0].request.variables.items;
  await answer(PERMISSION, permissionData(items, state.held));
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
  const portSelect = () =>
    dialog.getByRole('button', { name: /appAddress\.TargetPort/ });
  const pickPort = async (port: number) => {
    await user.click(portSelect());
    await user.click(
      await screen.findByRole('option', { name: new RegExp(`^${port},`) }),
    );
  };
  const submit = async (mutation = MUTATION) => {
    await user.click(dialog.getByRole('button', { name: 'button.Add' }));
    let operation: OperationDescriptor | undefined;
    await waitFor(() => {
      operation = page.pending(mutation)[0];
      expect(operation).toBeDefined();
    });
    return operation!;
  };
  const refuse = async (
    operation: OperationDescriptor,
    field: string,
    rule: string,
  ) => {
    await act(async () => {
      page.environment.mock.resolve(operation, {
        data: null,
        errors: [
          {
            message: 'refused by the server',
            extensions: { errors: [{ field, rule }] },
          },
        ],
      } as never);
    });
  };
  return { ...page, portSelect, pickPort, submit, refuse };
};

const input = (more: object = {}) => ({
  ingressGatewayGroupId: 'group-id',
  ...more,
});

describe('DeploymentDetailPage adding an address', () => {
  beforeEach(() => {
    // jsdom has no scrollIntoView; the group select scrolls its highlighted row.
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('asks for every permission in one request', async () => {
    const page = renderPage();
    await page.answer(TABLE, tabData(ADDRESSES));
    // An app of both lists, with two addresses, is one item.
    const items = await answerButton(page, {
      apps: [...ONE_APP, ...ONE_APP],
      ingresses: [...ONE_APP, { ingressId: 'ingress-2', targetPort: 9000 }],
    });

    expect(items).toEqual([
      { scopeType: 'ingress', scopeId: 'ingress-1', entityType: 'ingress' },
      { scopeType: 'ingress', scopeId: 'ingress-2', entityType: 'ingress' },
      {
        scopeType: 'deployment',
        scopeId: DEPLOYMENT,
        entityType: 'deployment',
      },
      { scopeType: 'project', scopeId: 'project-id', entityType: 'ingress' },
    ]);
  });

  const APP = { 'ingress-1': ['UPDATE'] };
  const NO_APP = { 'ingress-1': ['READ'] };
  const NO_DEPLOYMENT = { [DEPLOYMENT]: ['READ'] };
  const NO_CREATE = { 'project-id': [] };

  it.each([
    [
      'only the app',
      { ...APP, ...NO_DEPLOYMENT, ...NO_CREATE },
      [null, 'appAddress.NoAppCreatePermission'],
    ],
    [
      'the app and the deployment without ingress creation',
      { ...APP, ...NO_CREATE },
      [null, 'appAddress.NoAppCreatePermission'],
    ],
    [
      'the deployment and ingress creation',
      NO_APP,
      ['appAddress.NoAppUpdatePermission', null],
    ],
    ['all of them', APP, [null, null]],
  ])('offers the ports to a holder of %s', async (_name, held, reasons) => {
    const { user, dialog, portSelect } = await openForm(undefined, { held });
    await user.click(portSelect());
    const options = await screen.findAllByRole('option');

    // 7000 is not an HTTP port.
    expect(options.map((option) => option.textContent)).toEqual(
      ['8000, HTTP', '9000, PREOPEN'].map(
        (label, index) => label + (reasons[index] ?? ''),
      ),
    );
    options.forEach((option, index) => {
      const reason = reasons[index];
      expect(option.getAttribute('aria-disabled') === 'true').toBe(!!reason);
      // The reason wraps instead of being cut to one line.
      if (reason) {
        expect(within(option).getByText(reason)).toHaveStyle({
          display: 'block',
          whiteSpace: 'normal',
          minWidth: '100%',
        });
      }
    });
    expect(dialog.getByText('appAddress.TargetPortHelp')).toBeInTheDocument();
  });

  it.each([
    ['the deployment alone', { ...NO_APP, ...NO_CREATE }],
    ['ingress creation alone', { ...NO_APP, ...NO_DEPLOYMENT }],
    ['nothing', { ...NO_APP, ...NO_DEPLOYMENT, ...NO_CREATE }],
  ])('shows no button to a holder of %s', async (_name, held) => {
    const page = renderPage();
    await page.answer(TABLE, tabData(ADDRESSES));
    await answerButton(page, { held });

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(addButton()).not.toBeInTheDocument();
  });

  it.each([
    [
      'while the deployment stops',
      { state: 'TERMINATING' },
      'deployment.DeploymentStopped',
    ],
    ['without a revision', { current: null }, 'appAddress.NoActiveRevision'],
    [
      'without an HTTP port',
      { current: [[7000, 'TCP'] as Port] },
      'appAddress.NoHttpPort',
    ],
  ])('cannot add %s', async (_name, state, reason) => {
    const page = renderPage();
    await page.answer(TABLE, tabData(ADDRESSES));
    await answerButton(page, state);

    // A button with a reason stays focusable, so it is `aria-disabled`.
    expect(addButton()).toHaveAttribute('aria-disabled', 'true');
    expect(addButton()).toHaveAccessibleDescription(reason);
  });

  it('makes the app of the first address, then adds to it', async () => {
    const page = await openForm(undefined, { apps: [], current: ONE_PORT });
    const { environment, pending, answer, dialog, submit, user } = page;
    expect(dialog.getByText('appAddress.PublicNotice')).toBeInTheDocument();
    // The only port is picked.
    expect(page.portSelect()).toHaveTextContent('8000, HTTP');

    const mutation = await submit(CREATE_APP);
    expect(mutation.request.variables).toEqual({
      deploymentId: DEPLOYMENT,
      input: { targetPort: 8000, frontends: [input()] },
    });
    await act(async () => {
      environment.mock.resolve(mutation, {
        data: { createDeploymentIngress: { id: 'ingress-node-id' } },
      });
    });

    await waitFor(() => expect(pending(BUTTON)).toHaveLength(1));
    await answerButton(page, {
      apps: [{ ingressId: 'ingress-new', targetPort: 8000 }],
      current: ONE_PORT,
    });
    await answer(TABLE, tabData(ADDRESSES));

    await user.click(addButton()!);
    const again = within(await screen.findByRole('dialog'));
    const groupSelect = {
      name: /ingressGatewayGroup\.IngressGatewayGroup/,
    };
    // Relay keeps the list the first dialog read for up to 5 minutes when a
    // render of it never committed, and then does not ask for it again.
    await waitFor(() =>
      expect(
        pending(GROUPS)[0] ?? again.queryByRole('combobox', groupSelect),
      ).toBeTruthy(),
    );
    if (pending(GROUPS).length) await answer(GROUPS, groupsData);
    await user.click(await again.findByRole('combobox', groupSelect));
    await user.click(await screen.findByRole('option', { name: /lab-public/ }));
    await user.click(again.getByRole('button', { name: 'button.Add' }));
    await waitFor(() => expect(pending(MUTATION)).toHaveLength(1));
    expect(pending(MUTATION)[0].request.variables).toEqual({
      ingressId: 'ingress-new',
      input: input(),
    });
  });

  const FIRST_PORT_APP = [{ ingressId: 'ingress-0', targetPort: null }];

  it.each([
    ['the app of the port', ONE_APP, PORTS, 8000, 'ingress-1'],
    ['the app of the first port', FIRST_PORT_APP, PORTS, 8000, 'ingress-0'],
    [
      'the app of the first port of the target revision',
      FIRST_PORT_APP,
      [PORTS[1], PORTS[0]],
      9000,
      'ingress-0',
    ],
  ])('adds to %s', async (_name, apps, target, port, ingressId) => {
    const { pickPort, submit } = await openForm(undefined, { apps, target });
    await pickPort(port);

    const mutation = await submit();
    expect(mutation.request.variables).toEqual({ ingressId, input: input() });
  });

  it.each([
    ['the port', ONE_APP, 'ingress-1'],
    ['the first port', FIRST_PORT_APP, 'ingress-0'],
  ])(
    'adds to an app of %s that no listed address has',
    async (_name, ingresses, ingressId) => {
      const { pickPort, submit } = await openForm(undefined, {
        apps: [],
        ingresses,
      });
      await pickPort(8000);

      const mutation = await submit();
      expect(mutation.request.variables).toEqual({
        ingressId,
        input: input(),
      });
    },
  );

  it('turns off the port of an app the search leaves out', async () => {
    const { user, portSelect } = await openForm(undefined, {
      ingresses: [],
      held: { 'ingress-1': [] },
    });
    await user.click(portSelect());
    const [taken, free] = await screen.findAllByRole('option');

    expect(taken).toHaveAttribute('aria-disabled', 'true');
    expect(taken).toHaveTextContent('appAddress.NoAppUpdatePermission');
    expect(free).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('makes an app for a port the first port app does not have', async () => {
    const { pickPort, submit } = await openForm(undefined, {
      apps: FIRST_PORT_APP,
    });
    await pickPort(9000);

    const mutation = await submit(CREATE_APP);
    expect(mutation.request.variables.input).toEqual({
      targetPort: 9000,
      frontends: [input()],
    });
  });

  it.each([
    ['its app is released', []],
    [
      'another app appears',
      [...ONE_APP, { ingressId: 'ingress-3', targetPort: 9000 }],
    ],
  ])(
    'keeps the typed name and the picked port when %s',
    async (_name, next) => {
      const page = await openForm('qwen3-chat');
      const { pending, pickPort, portSelect, submit } = page;
      await pickPort(8000);

      // The read of a poll; the permissions of the new apps are still read.
      await act(async () => {
        fetchQuery(
          page.environment,
          deploymentAddressAddButtonQuery,
          { deploymentId: DEPLOYMENT },
          { fetchPolicy: 'network-only' },
        ).subscribe({});
      });
      await page.answer(BUTTON, buttonData({ apps: next }));
      await waitFor(() => expect(pending(PERMISSION)).toHaveLength(1));
      const items = pending(PERMISSION)[0].request.variables.items;
      // The answer takes the permissions away.
      await page.answer(
        PERMISSION,
        permissionData(items, {
          [DEPLOYMENT]: [],
          'ingress-1': [],
          'ingress-3': [],
        }),
      );

      expect(
        page.dialog.getByRole('textbox', { name: 'appAddress.AddressName' }),
      ).toHaveValue('qwen3-chat');
      expect(portSelect()).toHaveTextContent('8000, HTTP');
      const mutation = await submit();
      expect(mutation.request.variables.ingressId).toBe('ingress-1');
    },
  );

  it.each([
    ['is allowed', ['UPDATE']],
    ['is not allowed', ['READ']],
  ])(
    'reads the apps again for a taken port, whose app %s',
    async (_name, held) => {
      const page = await openForm('qwen3-chat', { apps: [] });
      const { pickPort, submit, refuse, dialog, pending, user } = page;
      await pickPort(9000);
      await refuse(await submit(CREATE_APP), 'targetPort', 'in_use');

      expect(
        await dialog.findByText('appAddress.PortHasApp'),
      ).toBeInTheDocument();
      await waitFor(() => expect(pending(BUTTON)).toHaveLength(1));
      await answerButton(page, {
        apps: [{ ingressId: 'ingress-9', targetPort: 9000 }],
        held: { 'ingress-9': held },
      });
      expect(
        dialog.getByRole('textbox', { name: 'appAddress.AddressName' }),
      ).toHaveValue('qwen3-chat');
      expect(page.portSelect()).toHaveTextContent('9000, PREOPEN');

      if (held.includes('UPDATE')) {
        const mutation = await submit();
        expect(mutation.request.variables.ingressId).toBe('ingress-9');
      } else {
        // The closed option list has the reason too.
        const shown = () =>
          dialog.queryAllByText('appAddress.NoAppUpdatePermission').length;
        const before = shown();
        await user.click(dialog.getByRole('button', { name: 'button.Add' }));
        await waitFor(() => expect(shown()).toBe(before + 1));
        expect(pending(MUTATION)).toHaveLength(0);
        expect(pending(CREATE_APP)).toHaveLength(0);
      }
    },
  );

  it('requires a port and the group while the list is still read', async () => {
    const { pending, user, dialog } = await openDialog();
    await waitFor(() => expect(pending(GROUPS)).toHaveLength(1));

    await user.click(dialog.getByRole('button', { name: 'button.Add' }));

    await waitFor(() =>
      expect(dialog.getAllByText('data.explorer.ValueRequired')).toHaveLength(
        2,
      ),
    );
    expect(pending(MUTATION)).toHaveLength(0);
    expect(pending(CREATE_APP)).toHaveLength(0);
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

  // A new app names the fields of its address under `frontends[0]`.
  it.each([
    ['createIngressFrontend', ONE_APP, '', MUTATION],
    ['createDeploymentIngress', [], 'frontends[0].', CREATE_APP],
  ])(
    'shows the refusals of %s at their fields',
    async (_name, apps, prefix, name) => {
      const { dialog, pickPort, submit, refuse } = await openForm(
        'qwen3-chat',
        { apps },
      );
      await pickPort(8000);
      const nameInput = dialog.getByRole('textbox', {
        name: 'appAddress.AddressName',
      });
      const beforeName = (text: HTMLElement) =>
        !!(
          text.compareDocumentPosition(nameInput) &
          Node.DOCUMENT_POSITION_FOLLOWING
        );

      for (const [field, rule, text, isBefore] of [
        ['ingressGatewayGroupId', 'in_use', 'appAddress.GroupInUse', true],
        ['subdomain', 'in_use', 'appAddress.NameInUse', false],
        ['port', 'in_use', 'appAddress.PortInUse', false],
        ['port', 'invalid', 'refused by the server', false],
      ] as const) {
        await refuse(await submit(name), prefix + field, rule);
        expect(beforeName(await dialog.findByText(text))).toBe(isBefore);
        expect(nameInput).toHaveValue('qwen3-chat');
      }
    },
  );

  it('shows a port the server cannot take at the port field', async () => {
    const { dialog, pickPort, submit, refuse, pending } = await openForm(
      'qwen3-chat',
      { apps: [] },
    );
    await pickPort(9000);
    await refuse(await submit(CREATE_APP), 'targetPort', 'invalid');

    expect(
      await dialog.findByText('appAddress.TargetPortRefused'),
    ).toBeInTheDocument();
    expect(pending(BUTTON)).toHaveLength(0);
  });

  it('shows the text of the server for a field it does not know', async () => {
    const { dialog, pickPort, submit, refuse } = await openForm('qwen3-chat');
    await pickPort(8000);
    await refuse(await submit(), 'portEnforcement', 'invalid');

    expect(
      await screen.findByText('refused by the server'),
    ).toBeInTheDocument();
    expect(
      dialog.getByRole('textbox', { name: 'appAddress.AddressName' }),
    ).toHaveValue('qwen3-chat');
  });
});

describe('DeploymentDetailPage address being prepared', () => {
  const STATE_QUERY = 'DeploymentDetailPageAddressStateQuery';
  const waiting = (
    ingressGatewayGroupPurpose: 'PUBLIC' | 'AUTHENTICATED' = 'AUTHENTICATED',
  ) => ({ url: null, state: 'PENDING', ingressGatewayGroupPurpose });
  const applied = {
    url: 'https://qwen3.apps.example.com',
    state: 'APPLIED',
    ingressGatewayGroupPurpose: 'AUTHENTICATED',
  };
  const failed = { ...waiting(), state: 'FAILED' };
  const renderWith = (items: object[], deployment: object = {}) =>
    renderPage(`${PATH}?tab=replicas`, {
      addresses: { items },
      ...deployment,
    });
  const WHOLE = 'deployment.PreparingDeploymentAndAddress';
  const ADDRESS_ONLY = 'deployment.PreparingAddress';
  const GUIDE = 'deployment.PreparingAddressTokenGuide';
  const READY = 'deployment.DeploymentReady';
  const STARTING = { state: 'DEPLOYING', runningReplicas: { totalCount: 0 } };
  const NO_DESIRED = { desiredReplicaCount: 0 };
  const NO_RUNNING_WARNING = 'deployment.NoRunningReplicas';
  const NO_DESIRED_WARNING = 'deployment.NoDesiredReplicas';
  const stateData = (items: object[]) => ({
    data: {
      nodes: [
        {
          __typename: 'Deployment',
          id: 'deployment-node-id',
          state: 'READY',
          desiredState: null,
          currentRevisionId: 'revision-1',
          targetRevisionId: 'revision-1',
          url: null,
          replicaCount: 1,
          desiredReplicaCount: 1,
          runningReplicas: { totalCount: 1 },
          addresses: { items },
        },
      ],
    },
  });

  it.each([
    ['a starting deployment', STARTING, WHOLE],
    ['a running deployment', {}, ADDRESS_ONLY],
  ])('says so for %s, and not that it is ready', async (_, extra, title) => {
    renderWith([waiting()], extra);

    expect(await screen.findByText(title)).toBeInTheDocument();
    expect(screen.getByText(GUIDE)).toBeInTheDocument();
    expect(screen.queryByText(READY)).not.toBeInTheDocument();
  });

  it.each([
    ['READY', {}],
    ['DEPLOYING', STARTING],
  ])(
    'leaves the token guide out with no desired replica, %s',
    async (_, extra) => {
      renderWith([waiting()], { ...extra, ...NO_DESIRED });

      expect(await screen.findByText(ADDRESS_ONLY)).toBeInTheDocument();
      expect(screen.queryByText(GUIDE)).not.toBeInTheDocument();
      expect(screen.getByText(NO_DESIRED_WARNING)).toBeInTheDocument();
    },
  );

  it('does not warn of no replica while a deployment starts', async () => {
    renderWith([waiting()], STARTING);

    expect(await screen.findByText(WHOLE)).toBeInTheDocument();
    expect(screen.queryByText(NO_RUNNING_WARNING)).not.toBeInTheDocument();
  });

  it('warns of no running replica of a ready deployment', async () => {
    renderWith([waiting()], { runningReplicas: { totalCount: 0 } });

    expect(await screen.findByText(WHOLE)).toBeInTheDocument();
    expect(screen.getByText(NO_RUNNING_WARNING)).toBeInTheDocument();
  });

  it('leaves the token guide out for a public address', async () => {
    renderWith([waiting('PUBLIC')], STARTING);

    expect(await screen.findByText(WHOLE)).toBeInTheDocument();
    expect(screen.queryByText(GUIDE)).not.toBeInTheDocument();
  });

  it.each([
    ['with no address, or none it may read', [], {}],
    ['with an open address', [waiting(), applied], {}],
    ['with failed addresses only', [failed], {}],
    ['while stopping', [waiting()], { desiredState: 'TERMINATED' }],
    ['once stopped', [waiting()], { state: 'TERMINATED' }],
    [
      'with no revision',
      [waiting()],
      { currentRevisionId: null, targetRevisionId: null },
    ],
  ])('shows nothing %s', async (_, items, extra) => {
    renderWith(items, extra);
    await screen.findByRole('heading', { name: 'my-deployment' });

    expect(screen.queryByText(WHOLE)).not.toBeInTheDocument();
    expect(screen.queryByText(ADDRESS_ONLY)).not.toBeInTheDocument();
  });

  it('keeps the screen over a failed read and leaves once applied', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { environment } = renderPage(`${PATH}?tab=overview`, {
      addresses: { items: [waiting()] },
    });
    const advance = (ms: number) =>
      act(() => vi.advanceTimersByTimeAsync(ms) as unknown as Promise<void>);
    expect(await screen.findByText(ADDRESS_ONLY)).toBeInTheDocument();
    const before = new Set(environment.mock.getAllOperations());
    const sent = () =>
      environment.mock
        .getAllOperations()
        .filter((operation) => !before.has(operation));

    await advance(5_000);
    const names = sent().map((operation) => operation.request.node.params.name);
    await act(async () => {
      environment.mock.reject(sent()[0], new Error('network'));
    });
    expect(screen.getByText(ADDRESS_ONLY)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'my-deployment' }),
    ).toBeInTheDocument();
    // Neither the page query nor a query of a card was sent again.
    expect(names).toEqual([STATE_QUERY]);

    await advance(5_000);
    await act(async () => {
      environment.mock.resolve(sent()[0], stateData([applied]) as never);
    });
    expect(screen.queryByText(ADDRESS_ONLY)).not.toBeInTheDocument();
    expect(screen.getByText(READY)).toBeInTheDocument();

    await advance(10_000);
    expect(sent()).toHaveLength(0);
    vi.useRealTimers();
  });

  it('reads the page once and stops when the deployment is gone', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { environment, pending } = renderWith([waiting()]);
    const advance = (ms: number) =>
      act(() => vi.advanceTimersByTimeAsync(ms) as unknown as Promise<void>);
    expect(await screen.findByText(ADDRESS_ONLY)).toBeInTheDocument();

    await advance(5_000);
    await act(async () => {
      environment.mock.resolve(pending(STATE_QUERY)[0], {
        data: { nodes: [null] },
      });
    });
    const reads = pending('DeploymentDetailPageQuery');
    expect(reads).toHaveLength(1);
    await act(async () => {
      environment.mock.resolve(reads[0], {
        data: { deployment: null },
        errors: [{ message: 'Insufficient permission', path: ['deployment'] }],
      } as never);
    });
    expect(
      screen.getByRole('heading', {
        name: 'deployment.NotAccessibleOrDeleted',
      }),
    ).toBeInTheDocument();

    await advance(10_000);
    expect(pending(STATE_QUERY)).toHaveLength(0);
    expect(pending('DeploymentDetailPageQuery')).toHaveLength(0);
    vi.useRealTimers();
  });

  it.each([
    ['says it is being prepared', stateData([waiting()]), ADDRESS_ONLY],
    ['keeps the screen when that read fails', new Error('network'), READY],
  ])('after an address is added, %s', async (_, answered, shown) => {
    Element.prototype.scrollIntoView = vi.fn();
    const { environment, pickPort, submit, pending, answer } = await openForm();
    await pickPort(8000);
    const mutation = await submit();
    expect(pending(STATE_QUERY)).toHaveLength(0);
    await act(async () => {
      environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });
    await answer(STATE_QUERY, answered);

    expect(await screen.findByText(shown)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'my-deployment' }),
    ).toBeInTheDocument();
  });
});
