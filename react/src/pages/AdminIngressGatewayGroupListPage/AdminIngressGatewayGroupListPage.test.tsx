/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { BAIApp } from '../../app-shim';
import AdminIngressGatewayGroupListPage from './AdminIngressGatewayGroupListPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

const group = (overrides: object) => ({
  id: 'g1',
  entityId: '00000000-0000-0000-0000-000000000001',
  name: 'default-auth',
  purpose: 'AUTHENTICATED',
  network: 'EXTERNAL',
  wildcardDomain: 'apps.example.com',
  isDefault: true,
  ingressGateways: { totalCount: 2 },
  ingressFrontends: { totalCount: 34 },
  ...overrides,
});

const operationNamed = async (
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

const resolveList = async (
  environment: RelayMockEnvironment,
  items: object[],
) => {
  const operation = await operationNamed(
    environment,
    'AdminIngressGatewayGroupListPageQuery',
  );
  await act(async () => {
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        IngressGatewayGroupPage: () => ({ totalCount: items.length, items }),
      }),
    );
  });
  return operation;
};

const renderPage = () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter hasMemory>
        <MemoryRouter>
          <BAIApp>
            <Suspense fallback={null}>
              <AdminIngressGatewayGroupListPage />
            </Suspense>
          </BAIApp>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const openCreate = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(
    await screen.findByRole('button', {
      name: /ingressGatewayGroup.CreateIngressGatewayGroup/,
    }),
  );
  return within(await screen.findByRole('dialog'));
};

describe('AdminIngressGatewayGroupListPage', () => {
  it('shows the domain, and that a group without one makes no address', async () => {
    const environment = renderPage();
    await resolveList(environment, [
      group({}),
      group({
        id: 'g2',
        name: 'default-public',
        purpose: 'PUBLIC',
        wildcardDomain: null,
        ingressGateways: { totalCount: 0 },
      }),
    ]);

    expect(await screen.findByText('*.apps.example.com')).toBeInTheDocument();
    expect(
      screen.getAllByText('ingressGatewayGroup.CannotMakeAddress'),
    ).toHaveLength(1);
    expect(
      screen.getAllByText('ingressGatewayGroup.RegistrationRequired'),
    ).toHaveLength(1);
  });

  it('sends the domain without *. and lists the group after saving', async () => {
    const user = userEvent.setup();
    const environment = renderPage();
    await resolveList(environment, []);

    const dialog = await openCreate(user);
    await user.type(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Name' }),
      'lab-auth',
    );
    await user.type(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.Domain' }),
      '*.lab.example.com',
    );
    await user.type(
      dialog.getByRole('textbox', { name: 'ingressGatewayGroup.TcpPorts' }),
      '10000-10001',
    );
    await user.click(
      dialog.getByRole('radio', { name: 'ingressGatewayGroup.Public' }),
    );
    await user.click(
      dialog.getByRole('radio', { name: 'ingressGatewayGroup.Internal' }),
    );
    await user.click(dialog.getByRole('switch'));
    await user.click(dialog.getByRole('button', { name: 'button.Create' }));

    const mutation = await operationNamed(
      environment,
      'IngressGatewayGroupSettingModalCreateMutation',
    );
    expect(mutation.request.variables.input).toEqual({
      name: 'lab-auth',
      purpose: 'PUBLIC',
      network: 'INTERNAL',
      wildcardDomain: 'lab.example.com',
      httpsPorts: [],
      tcpPorts: [10000, 10001],
      allowedClientIps: [],
      isDefault: true,
    });
    await act(async () => {
      environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation),
      );
    });

    await resolveList(environment, [
      group({ name: 'lab-auth', wildcardDomain: 'lab.example.com' }),
    ]);
    expect(await screen.findByText('*.lab.example.com')).toBeInTheDocument();
  });

  it('keeps the input and shows a taken name on the name field', async () => {
    const user = userEvent.setup();
    const environment = renderPage();
    await resolveList(environment, []);

    const dialog = await openCreate(user);
    const name = dialog.getByRole('textbox', {
      name: 'ingressGatewayGroup.Name',
    });
    await user.type(name, 'lab-auth');
    await user.click(dialog.getByRole('button', { name: 'button.Create' }));
    const mutation = await operationNamed(
      environment,
      'IngressGatewayGroupSettingModalCreateMutation',
    );
    await act(async () => {
      environment.mock.reject(
        mutation,
        Object.assign(new Error('relay'), {
          source: {
            errors: [
              {
                message: 'Conflict',
                extensions: { code: 'ingress-gateway-group_create_conflict' },
              },
            ],
          },
        }),
      );
    });

    expect(
      await screen.findByText('ingressGatewayGroup.NameTaken'),
    ).toBeInTheDocument();
    expect(name).toHaveValue('lab-auth');
  });

  it('asks the server to filter by purpose and name', async () => {
    const user = userEvent.setup();
    const environment = renderPage();
    const first = await resolveList(environment, []);
    expect(first.request.variables).toMatchObject({ limit: 10, offset: 0 });

    await user.click(
      screen.getByRole('radio', { name: 'ingressGatewayGroup.Public' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'ingressGatewayGroup.SearchByName' }),
      'a',
    );

    await waitFor(() =>
      expect(
        environment.mock
          .getAllOperations()
          .map((op) => op.request.variables.filter),
      ).toContainEqual({
        purpose: { equals: 'PUBLIC' },
        name: { iContains: 'a' },
      }),
    );
  });
});
