/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AdminIngressGatewayGroupListPage from '../AdminIngressGatewayGroupListPage/AdminIngressGatewayGroupListPage';
import AdminIngressGatewayGroupDetailPage from './AdminIngressGatewayGroupDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const GROUP_ID = '00000000-0000-0000-0000-000000000001';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

const navigation = vi.hoisted(() => ({ toList: () => {} }));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => () => navigation.toList(),
}));

it('returns to the list without the deleted group', async () => {
  const user = userEvent.setup();
  const environment = createMockEnvironment();
  const group = {
    id: 'g1',
    entityId: GROUP_ID,
    name: 'partner-auth',
    purpose: 'AUTHENTICATED',
    network: 'EXTERNAL',
    wildcardDomain: null,
    isDefault: false,
    httpsPorts: [],
    tcpPorts: [],
    allowedClientIps: [],
  };
  const resolve = async (name: string, items: object[] = [group]) => {
    let operation: OperationDescriptor | undefined;
    await waitFor(() => {
      operation = environment.mock
        .getAllOperations()
        .find((op) => op.request.node.params.name === name);
      expect(operation).toBeDefined();
    });
    await act(async () => {
      environment.mock.resolve(
        operation!,
        MockPayloadGenerator.generate(operation!, {
          IngressGatewayGroup: () => group,
          IngressGatewayGroupPage: () => ({ totalCount: items.length, items }),
          IngressGatewayPage: () => ({ totalCount: 0 }),
          IngressFrontendPage: () => ({ totalCount: 0 }),
        }),
      );
    });
  };

  const router = createMemoryRouter([
    { index: true, element: <AdminIngressGatewayGroupListPage /> },
    {
      path: ':ingressGatewayGroupId',
      element: <AdminIngressGatewayGroupDetailPage />,
    },
  ]);
  navigation.toList = () => void router.navigate('/');
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter hasMemory>
        <BAIApp>
          <Suspense fallback={null}>
            <RouterProvider router={router} />
          </Suspense>
        </BAIApp>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await resolve('AdminIngressGatewayGroupListPageQuery');
  expect(await screen.findByText('partner-auth')).toBeInTheDocument();

  await act(() => router.navigate(`/${GROUP_ID}`));
  await resolve('AdminIngressGatewayGroupDetailPageQuery');
  await user.click(
    await screen.findByRole('button', { name: /button.Delete/ }),
  );
  await resolve('AdminIngressGatewayGroupDetailPageDeleteCheckQuery');
  const dialog = within(await screen.findByRole('dialog'));
  await user.type(dialog.getByRole('textbox'), 'partner-auth');
  await user.click(dialog.getByRole('button', { name: /delete/i }));
  await resolve('IngressGatewayGroupDeleteModalMutation');

  // The list is shown from the store first, then with what the server has.
  expect(
    await screen.findByRole('button', {
      name: /ingressGatewayGroup.CreateIngressGatewayGroup/,
    }),
  ).toBeInTheDocument();
  await resolve('AdminIngressGatewayGroupListPageQuery', []);
  await waitFor(() =>
    expect(screen.queryByText('partner-auth')).not.toBeInTheDocument(),
  );
});
