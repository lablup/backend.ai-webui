/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentAccessTokensCard from './DeploymentAccessTokensCard';
import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * FR-3679: a disabled "Create Access Token" button must name WHY it is
 * disabled. `t` is identity-mapped, so the assertions read as i18n keys.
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

const Harness: React.FC<{
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
  onTokensChange?: () => void;
}> = (props) => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentAccessTokensCardTestQuery($deploymentId: ID!) {
        deployment(id: $deploymentId) {
          ...DeploymentAccessTokensCard_deployment
        }
      }
    `,
    { deploymentId: 'deployment-0000' },
  );
  return (
    <DeploymentAccessTokensCard
      deploymentFrgmt={data.deployment}
      deploymentId="deployment-0000"
      {...props}
    />
  );
};

// The row-action cell picks visible buttons over the overflow menu from the
// container's width, which jsdom always reports as 0. Give it room so the
// Delete button — and its reason tooltip — is the path under test.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    value: 800,
  });
});

const TOKEN_ROW: {
  node: { id: string; fieldId: string; token: string; expiresAt?: string };
} = {
  node: {
    id: btoa('AccessToken:token-0000'),
    fieldId: 'token-0000',
    token: 'bai-token-0000',
  },
};

let lastEnvironment: RelayMockEnvironment;
let resolvePayload: (
  operation: any,
) => ReturnType<typeof MockPayloadGenerator.generate>;

const renderCard = ({
  endpointUrl = 'https://endpoint.example',
  tokenEdges = [] as Array<typeof TOKEN_ROW>,
  search = '',
  onUrlUpdate,
  ...props
}: {
  endpointUrl?: string | null;
  tokenEdges?: Array<typeof TOKEN_ROW>;
  search?: string;
  onUrlUpdate?: (event: { searchParams: URLSearchParams }) => void;
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
  onTokensChange?: () => void;
} = {}) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const resolve = (operation: any) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        id: btoa('ModelDeployment:deployment-0000'),
        networkAccess: { endpointUrl },
        accessTokens: { count: tokenEdges.length, edges: tokenEdges },
      }),
    });
  environment.mock.queueOperationResolver(resolve);
  lastEnvironment = environment;
  resolvePayload = resolve;
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={search} onUrlUpdate={onUrlUpdate}>
        <Suspense fallback={null}>
          <Harness {...props} />
        </Suspense>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
};

// The inner table issues its own list query after the card's fragment query
// has resolved, so the queued resolver alone leaves it suspended. Drain
// whatever is pending until nothing is.
const flushPendingOperations = async () => {
  await waitFor(() => {
    const pending = lastEnvironment.mock.getAllOperations();
    pending.forEach((operation) =>
      lastEnvironment.mock.resolve(operation, resolvePayload(operation)),
    );
    expect(lastEnvironment.mock.getAllOperations()).toHaveLength(0);
  });
};

const createButton = () =>
  screen.getByRole('button', { name: /deployment\.accessToken\.Create/ });

describe('DeploymentAccessTokensCard — disabled create button states (FR-3679)', () => {
  it('names the reason and stays inert when the network endpoint is not issued', async () => {
    renderCard({ endpointUrl: null });

    const button = await waitFor(createButton);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    // The reason is reachable: rendered in the DOM and wired via aria-describedby.
    expect(
      screen.getByText('deployment.accessToken.EndpointNotIssuedYet'),
    ).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-describedby');

    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(
      screen.queryByText('deployment.accessToken.Expiration'),
    ).not.toBeInTheDocument();
  });

  it('names the ownership reason when the current user is not the owner', async () => {
    renderCard({ isOwnedByCurrentUser: false });

    const button = await waitFor(createButton);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.accessToken.OnlyOwnerCanManage'),
    ).toBeInTheDocument();
  });

  it('names the stopped-deployment reason, which outranks the others', async () => {
    renderCard({ endpointUrl: null, isDeploymentDestroying: true });

    const button = await waitFor(createButton);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.DeploymentStopped'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.accessToken.EndpointNotIssuedYet'),
    ).not.toBeInTheDocument();
  });

  it('carries no reason and opens the modal when creation is allowed', async () => {
    renderCard();

    const button = await waitFor(createButton);
    expect(button).not.toHaveAttribute('aria-disabled');
    expect(
      screen.queryByText('deployment.accessToken.EndpointNotIssuedYet'),
    ).not.toBeInTheDocument();

    await userEvent.click(button);
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'deployment.accessToken.Expiration',
    );
  });
});

describe('DeploymentAccessTokensCard — the row Delete action carries the same reason', () => {
  const deleteButton = () =>
    screen.getByRole('button', { name: /deployment\.accessToken\.Delete/ });

  it('names the ownership reason on the row action and stays inert', async () => {
    renderCard({ tokenEdges: [TOKEN_ROW], isOwnedByCurrentUser: false });

    await flushPendingOperations();
    const button = await waitFor(deleteButton);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getAllByText('deployment.accessToken.OnlyOwnerCanManage').length,
    ).toBeGreaterThan(0);

    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('leaves the row action enabled when the deployment is owned and live', async () => {
    renderCard({ tokenEdges: [TOKEN_ROW] });
    await flushPendingOperations();

    const button = await waitFor(deleteButton);
    expect(button).not.toHaveAttribute('aria-disabled');
  });
});

describe('DeploymentAccessTokensCard — table state in the URL (#12028)', () => {
  const listQueryVariables = () =>
    lastEnvironment.mock
      .getAllOperations()
      .find(
        (operation) =>
          operation.request.node.params.name ===
          'DeploymentAccessTokensCardListQuery',
      )?.request.variables;

  it('reads the page and the order from its `at*` keys', async () => {
    renderCard({ search: '?atCurrent=3&atPageSize=20&atOrder=expiresAt' });

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()).toMatchObject({
      limit: 20,
      offset: 40,
      orderBy: [{ field: 'EXPIRES_AT', direction: 'ASC' }],
    });
  });

  it('writes a chosen order to `atOrder` and goes back to the first page', async () => {
    const onUrlUpdate = vi.fn();
    renderCard({
      tokenEdges: [TOKEN_ROW],
      search: '?atCurrent=2',
      onUrlUpdate,
    });
    await flushPendingOperations();

    await userEvent.click(
      await screen.findByText('deployment.accessToken.Expiration'),
    );

    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall![0];
    expect(searchParams.get('atOrder')).toMatch(/expiresAt$/);
    expect(searchParams.get('atCurrent')).toBeNull();
  });
});

describe('DeploymentAccessTokensCard — expiry filter (#12641)', () => {
  const listQueryVariables = () =>
    lastEnvironment.mock
      .getAllOperations()
      .find(
        (operation) =>
          operation.request.node.params.name ===
          'DeploymentAccessTokensCardListQuery',
      )?.request.variables;

  it('asks for every token when no status is chosen', async () => {
    renderCard();

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()?.filter).toBeNull();
  });

  it('asks the server for expired tokens when `atStatus` is expired', async () => {
    renderCard({ search: '?atStatus=expired' });

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()?.filter).toEqual({
      expiresAt: { before: expect.any(String) },
    });
  });

  it('asks the server for valid tokens when `atStatus` is valid', async () => {
    renderCard({ search: '?atStatus=valid' });

    await waitFor(() => expect(listQueryVariables()).toBeDefined());
    expect(listQueryVariables()?.filter).toEqual({
      expiresAt: { after: expect.any(String) },
    });
  });

  it('writes the chosen status to `atStatus` and goes back to the first page', async () => {
    const onUrlUpdate = vi.fn();
    renderCard({ search: '?atCurrent=2', onUrlUpdate });
    await flushPendingOperations();

    await userEvent.click(
      await screen.findByRole('radio', {
        name: 'deployment.accessToken.Expired',
      }),
    );

    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall![0];
    expect(searchParams.get('atStatus')).toBe('expired');
    expect(searchParams.get('atCurrent')).toBeNull();
  });

  it('marks a token whose expiration has passed, and only that one', async () => {
    renderCard({
      tokenEdges: [
        {
          node: {
            ...TOKEN_ROW.node,
            expiresAt: '2020-01-01T00:00:00Z',
          },
        },
        {
          node: {
            id: btoa('AccessToken:token-0001'),
            fieldId: 'token-0001',
            token: 'bai-token-0001',
            expiresAt: '2999-01-01T00:00:00Z',
          },
        },
      ],
    });
    await flushPendingOperations();

    const rows = await screen.findAllByRole('row');
    const expiredRow = rows.find((row) =>
      row.textContent?.includes('bai-token-0000'),
    )!;
    const validRow = rows.find((row) =>
      row.textContent?.includes('bai-token-0001'),
    )!;
    expect(expiredRow).toHaveTextContent('deployment.accessToken.Expired');
    expect(validRow).not.toHaveTextContent('deployment.accessToken.Expired');
  });

  it('reads the list with one time when it is refreshed with a status chosen', async () => {
    renderCard({ search: '?atStatus=expired' });
    await flushPendingOperations();

    // Let the clock move past the first read.
    await new Promise((resolve) => setTimeout(resolve, 20));
    await userEvent.click(screen.getByRole('button', { name: /Refresh/ }));

    const listReads: Array<unknown> = [];
    const drain = () =>
      waitFor(() => {
        lastEnvironment.mock.getAllOperations().forEach((operation) => {
          if (
            operation.request.node.params.name ===
            'DeploymentAccessTokensCardListQuery'
          ) {
            listReads.push(operation.request.variables.filter);
          }
          lastEnvironment.mock.resolve(operation, resolvePayload(operation));
        });
        expect(listReads.length).toBeGreaterThan(0);
        expect(lastEnvironment.mock.getAllOperations()).toHaveLength(0);
      });
    await drain();
    // A read stamped with a stale time would be followed by a second one.
    await new Promise((resolve) => setTimeout(resolve, 50));
    await drain();
    expect(
      new Set(listReads.map((filter) => JSON.stringify(filter))).size,
    ).toBe(1);
  });

  it('says that no token matches the chosen status', async () => {
    renderCard({ search: '?atStatus=expired' });
    await flushPendingOperations();

    expect(
      await screen.findByText('deployment.accessToken.NoExpiredTokens'),
    ).toBeInTheDocument();
  });
});

describe('DeploymentAccessTokensCard — the page learns of a deleted token (#12028)', () => {
  it('says the token stops working at once, and calls onTokensChange once the delete succeeds', async () => {
    const onTokensChange = vi.fn();
    renderCard({ tokenEdges: [TOKEN_ROW], onTokensChange });
    await flushPendingOperations();

    await userEvent.click(
      await screen.findByRole('button', {
        name: /deployment\.accessToken\.Delete/,
      }),
    );
    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText('deployment.accessToken.DeleteRevokesNow'),
    ).toBeInTheDocument();
    await userEvent.type(
      within(dialog).getByRole('textbox'),
      'data.folders.DeleteForeverConfirmText',
    );
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Delete' }),
    );

    await waitFor(() => {
      const mutation = lastEnvironment.mock
        .getAllOperations()
        .find(
          (operation) =>
            operation.request.node.params.name ===
            'DeploymentAccessTokensCardDeleteMutation',
        );
      expect(mutation).toBeDefined();
      lastEnvironment.mock.resolve(mutation!, {
        data: {
          purgeAccessToken: { purgedId: TOKEN_ROW.node.id, fieldId: 'x' },
        },
      });
    });
    await waitFor(() => expect(onTokensChange).toHaveBeenCalledTimes(1));
  });
});
