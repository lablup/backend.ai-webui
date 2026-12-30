/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AppAddressDetailPage from './AppAddressDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const ADDRESS_ID = '00000000-0000-0000-0000-000000000001';
const DEPLOYMENT_ID = '00000000-0000-0000-0000-000000000002';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => (key: string) => `/project/default/${key}`,
}));

interface PageState {
  entityType?: 'deployment' | 'session';
  state?: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  url?: string | null;
  isGroupReadable?: boolean;
  isMissing?: boolean;
  httpsPorts?: number[];
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
}

const resolvePending = async (
  environment: RelayMockEnvironment,
  name: string,
  resolver: (
    operation: OperationDescriptor,
  ) => ReturnType<typeof MockPayloadGenerator.generate>,
) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);
    expect(operation).toBeDefined();
  });
  await act(async () => {
    environment.mock.resolve(operation!, resolver(operation!));
  });
};

const renderPage = async (
  initial: PageState = {},
  { tab = 'overview' }: { tab?: string } = {},
) => {
  const environment = createMockEnvironment();
  const state = {
    entityType: 'deployment',
    state: 'APPLIED',
    url: 'https://qwen3-chat.apps.example.com',
    subdomain: 'qwen3-chat',
    isGroupReadable: true,
    isMissing: false,
    httpsPorts: [443, 10000, 10001],
    purpose: 'AUTHENTICATED',
    ...initial,
  };
  const resolvePage = (operation: OperationDescriptor) =>
    state.isMissing
      ? {
          data: { ingressFrontend: null },
          errors: [
            {
              message: 'not found',
              path: ['ingressFrontend'],
              extensions: { code: 'ingress-frontend_read_bad-request' },
            },
          ],
        }
      : MockPayloadGenerator.generate(operation, {
          IngressFrontend: () => ({
            entityType: state.entityType,
            entityId: DEPLOYMENT_ID,
            appName: state.entityType === 'session' ? 'jupyter' : null,
            targetPort: null,
            ingressGatewayGroupId: ADDRESS_ID,
            ingressGatewayGroupName: 'default-auth',
            ingressGatewayGroupPurpose: state.purpose,
            ingressGatewayGroupNetwork: 'EXTERNAL',
            subdomain: state.subdomain,
            port: 443,
            url: state.url,
            state: state.state,
            failureReason: null,
          }),
        });
  const resolveDetail = (operation: OperationDescriptor) => {
    const payload = MockPayloadGenerator.generate(operation, {
      IngressGatewayGroup: () => ({
        wildcardDomain: 'apps.example.com',
        httpsPorts: state.httpsPorts,
        tcpPorts: [20000],
        allowedClientIps: [],
      }),
      Deployment: () => ({ name: 'qwen3' }),
      Session: () => ({ name: 'notebook' }),
    });
    return state.isGroupReadable
      ? payload
      : {
          data: { ...payload.data, ingressGatewayGroup: null },
          errors: [{ message: 'denied', path: ['ingressGatewayGroup'] }],
        };
  };
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter hasMemory>
        <MemoryRouter initialEntries={[`/${ADDRESS_ID}?tab=${tab}`]}>
          <BAIApp>
            <Suspense fallback={null}>
              <Routes>
                <Route path=":addressId" element={<AppAddressDetailPage />} />
              </Routes>
            </Suspense>
          </BAIApp>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await resolvePending(environment, 'AppAddressDetailPageQuery', resolvePage);
  if (!state.isMissing) {
    await resolvePending(environment, 'AppAddressDetailQuery', resolveDetail);
  }
  return { environment, state, resolvePage, resolveDetail };
};

describe('AppAddressDetailPage', () => {
  it('shows the address and its target', async () => {
    await renderPage();

    expect(
      await screen.findByRole('link', {
        name: /https:\/\/qwen3-chat\.apps\.example\.com/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'qwen3' })).toHaveAttribute(
      'href',
      `/project/default/deployments/${DEPLOYMENT_ID}`,
    );
    expect(
      screen.getByText('appAddress.FirstPortOfRevision'),
    ).toBeInTheDocument();
    expect(screen.getByText('appAddress.AccessGuide')).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
  });

  it('links a session address to the session', async () => {
    await renderPage({ entityType: 'session' });

    expect(
      await screen.findByRole('link', { name: 'notebook' }),
    ).toHaveAttribute('href', `/project/default/session/${DEPLOYMENT_ID}`);
  });

  it('shows the group of the address', async () => {
    await renderPage({}, { tab: 'ingress-gateway' });

    expect(await screen.findByText('*.apps.example.com')).toBeInTheDocument();
    expect(screen.getByText('443, 10000-10001')).toBeInTheDocument();
  });

  it('keeps what the address carries when the group cannot be read', async () => {
    await renderPage({ isGroupReadable: false }, { tab: 'ingress-gateway' });

    expect(await screen.findByText('default-auth')).toBeInTheDocument();
    expect(
      screen.queryByText('ingressGatewayGroup.Domain'),
    ).not.toBeInTheDocument();
  });

  it('says so when the address has no URL', async () => {
    await renderPage({ url: null, state: 'PENDING' });

    expect(
      await screen.findByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('appAddress.PreviousAddressNotice'),
    ).not.toBeInTheDocument();
  });

  it('says so when there is no such address', async () => {
    await renderPage({ isMissing: true });

    expect(await screen.findByText('appAddress.NotFound')).toBeInTheDocument();
  });

  it.each([
    ['deployment' as const, [], '443'],
    ['deployment' as const, [10000, 10001], '443, 10000-10001'],
    ['session' as const, [], '443, 20000'],
  ])(
    'always lists 443 for a %s with the HTTPS pool %j',
    async (entityType, httpsPorts, range) => {
      await renderPage({ entityType, httpsPorts }, { tab: 'ingress-gateway' });

      expect(await screen.findByText(range)).toBeInTheDocument();
    },
  );

  it('keeps the page when a later read fails, and reads again', async () => {
    const page = await renderPage({ state: 'PENDING' });
    const findRead = async () => {
      let operation: OperationDescriptor | undefined;
      await waitFor(
        () => {
          operation = page.environment.mock
            .getAllOperations()
            .find(
              (op) =>
                op.request.node.params.name === 'AppAddressDetailPageQuery',
            );
          expect(operation).toBeDefined();
        },
        { timeout: 7000 },
      );
      return operation!;
    };

    const failed = await findRead();
    await act(async () => {
      page.environment.mock.reject(failed, new Error('network'));
    });
    expect(screen.getByRole('heading')).toHaveTextContent('qwen3-chat');

    page.state.state = 'APPLIED';
    const next = await findRead();
    await act(async () => {
      page.environment.mock.resolve(next, page.resolvePage(next));
    });
    expect(
      (await screen.findAllByText('ingressGatewayGroup.State_APPLIED')).length,
    ).toBeGreaterThan(0);
  }, 20000);
});
