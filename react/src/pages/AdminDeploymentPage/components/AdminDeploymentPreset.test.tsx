/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminDeploymentPresetQuery as AdminDeploymentPresetQueryType } from '../../../__generated__/AdminDeploymentPresetQuery.graphql';
import AdminDeploymentPreset from './AdminDeploymentPreset';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider, type PreloadedQuery } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// The mock environment answers a lazy query, not a preloaded one.
vi.mock('react-relay', async (importOriginal) => {
  const relay = await importOriginal<typeof import('react-relay')>();
  return {
    ...relay,
    usePreloadedQuery: (
      query: Parameters<typeof relay.useLazyLoadQuery>[0],
      ref: { variables: object },
    ) => relay.useLazyLoadQuery(query, ref.variables),
  };
});
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message: {} }) },
}));
vi.mock('../../../hooks', () => ({ useWebUINavigate: () => vi.fn() }));
vi.mock('./AdminDeploymentPresetTable', () => ({ default: () => null }));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIDeleteConfirmModal: ({ target }: { target: string }) => (
    <div>{target}</div>
  ),
  BAIFetchKeyButton: () => null,
  BAIGraphQLPropertyFilter: () => null,
  useBAILogger: () => ({ logger: { error: vi.fn() } }),
  useIsLabelableEntityType: () => false,
}));

describe('AdminDeploymentPreset delete modal', () => {
  it('names a deployment preset as what is deleted', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <AdminDeploymentPreset
            queryRef={
              {
                variables: {},
              } as PreloadedQuery<AdminDeploymentPresetQueryType>
            }
            onReload={vi.fn()}
            tableSettings={{} as never}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(
      await screen.findByText('adminDeploymentPreset.DeploymentPreset'),
    ).toBeInTheDocument();
  });
});
