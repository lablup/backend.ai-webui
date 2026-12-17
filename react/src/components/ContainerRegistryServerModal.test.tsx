/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import type { ContainerRegistryServerModalTestQuery } from '../__generated__/ContainerRegistryServerModalTestQuery.graphql';
import ContainerRegistryServerModal from './ContainerRegistryServerModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options && 'count' in options ? `${key}:${options.count}` : key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    // The settings editor is outside what these tests cover.
    BAICodeEditor: () => React.createElement('div'),
  };
});

const SERVER_ID = '00000000-0000-4000-8000-000000000001';

const EditHarness = ({ onOk }: { onOk: (type: string) => void }) => {
  const { adminContainerRegistries } =
    useLazyLoadQuery<ContainerRegistryServerModalTestQuery>(
      graphql`
        query ContainerRegistryServerModalTestQuery @relay_test_operation {
          adminContainerRegistries(limit: 1) {
            items {
              ...ContainerRegistryServerModalFragment
            }
          }
        }
      `,
      {},
    );
  return (
    <ContainerRegistryServerModal
      open
      onCancel={vi.fn()}
      onOk={onOk}
      serverFrgmt={adminContainerRegistries.items[0]}
    />
  );
};

const renderEdit = () => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ContainerRegistry: () => ({
        entityId: SERVER_ID,
        registryName: 'harbor',
        url: 'https://harbor.example.com',
        type: 'harbor2',
        sslVerify: true,
        settings: {},
        namespaces: { totalCount: 3 },
      }),
      ContainerRegistryType: () => ({ name: 'harbor2' }),
    }),
  );
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ContainerRegistryType: () => ({ name: 'harbor2' }),
    }),
  );
  const onOk = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <EditHarness onOk={onOk} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { environment, onOk };
};

describe('ContainerRegistryServerModal', () => {
  it('tells an edit applies to every namespace of the server', async () => {
    renderEdit();

    expect(
      await screen.findByText('registry.ServerAppliesToNamespaces:3'),
    ).toBeInTheDocument();
  });

  it('sends only the changed field of the server', async () => {
    const user = userEvent.setup();
    const { environment } = renderEdit();
    const url = await screen.findByLabelText('registry.RegistryURL');

    await user.clear(url);
    await user.type(url, 'https://harbor2.example.com');
    await user.click(screen.getByRole('button', { name: 'button.Save' }));

    await waitFor(() => {
      expect(
        environment.mock
          .getAllOperations()
          .find(
            (operation) =>
              operation.request.node.params.name ===
              'ContainerRegistryServerModalUpdateMutation',
          ),
      ).toBeDefined();
    });
    const operation = environment.mock
      .getAllOperations()
      .find(
        (op) =>
          op.request.node.params.name ===
          'ContainerRegistryServerModalUpdateMutation',
      );
    expect(operation?.request.variables).toEqual({
      id: SERVER_ID,
      input: { url: 'https://harbor2.example.com' },
    });
  });
});
