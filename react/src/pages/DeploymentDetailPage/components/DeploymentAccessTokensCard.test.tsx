/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import { message } from '../../../app-shim';
import DeploymentAccessTokensCard from './DeploymentAccessTokensCard';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

const DEPLOYMENT_ID = '00000000-0000-4000-8000-000000000000';

const Harness: React.FC<{
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
}> = (props) => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentAccessTokensCardTestQuery($deploymentId: UUID!) {
        deployment(id: $deploymentId) {
          ...DeploymentAccessTokensCard_deployment
        }
      }
    `,
    { deploymentId: DEPLOYMENT_ID },
  );
  return (
    <DeploymentAccessTokensCard
      deploymentFrgmt={data.deployment}
      deploymentId={DEPLOYMENT_ID}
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

const TOKEN_ROW = {
  id: btoa('DeploymentAccessToken:token-0000'),
  fieldId: 'token-0000',
};

let lastEnvironment: RelayMockEnvironment;
let resolvePayload: (
  operation: any,
) => ReturnType<typeof MockPayloadGenerator.generate>;

const renderCard = ({
  endpointUrl = 'https://endpoint.example',
  tokenRows = [] as Array<typeof TOKEN_ROW>,
  ...props
}: {
  endpointUrl?: string | null;
  tokenRows?: Array<typeof TOKEN_ROW>;
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
} = {}) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const resolve = (operation: any) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        id: btoa(`Deployment:${DEPLOYMENT_ID}`),
        entityId: DEPLOYMENT_ID,
        url: endpointUrl,
        accessTokens: { totalCount: tokenRows.length, items: tokenRows },
      }),
    });
  environment.mock.queueOperationResolver(resolve);
  lastEnvironment = environment;
  resolvePayload = resolve;
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness {...props} />
      </Suspense>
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
    renderCard({ tokenRows: [TOKEN_ROW], isOwnedByCurrentUser: false });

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
    renderCard({ tokenRows: [TOKEN_ROW] });
    await flushPendingOperations();

    const button = await waitFor(deleteButton);
    expect(button).not.toHaveAttribute('aria-disabled');
  });
});

describe('DeploymentAccessTokensCard — the list carries no token text', () => {
  it('shows the token id and no token column', async () => {
    renderCard({ tokenRows: [TOKEN_ROW] });
    await flushPendingOperations();

    expect(await screen.findByText('token-0000')).toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', {
        name: 'deployment.accessToken.Token',
      }),
    ).not.toBeInTheDocument();
  });
});

const failures = [
  {
    kind: 'a Relay error with the server reason',
    error: Object.assign(
      new Error('No data returned for operation, got error(s): refused'),
      { source: { errors: [{ message: 'server refused it' }] } },
    ),
    shown: 'server refused it',
  },
  {
    kind: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

describe('DeploymentAccessTokensCard — a failed delete', () => {
  it.each(failures)('shows $kind', async ({ error, shown }) => {
    const user = userEvent.setup();
    const showError = vi.spyOn(message, 'error');
    renderCard({ tokenRows: [TOKEN_ROW] });
    await flushPendingOperations();

    await user.click(
      await screen.findByRole('button', {
        name: /deployment\.accessToken\.Delete/,
      }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(
      within(dialog).getByRole('textbox'),
      'data.folders.DeleteForeverConfirmText',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    act(() =>
      lastEnvironment.mock.reject(
        lastEnvironment.mock.getMostRecentOperation(),
        error,
      ),
    );

    expect(showError).toHaveBeenCalledWith(shown);
  });
});
