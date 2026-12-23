/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminRuntimeVariantListQuery as AdminRuntimeVariantListQueryType } from '../../../__generated__/AdminRuntimeVariantListQuery.graphql';
import AdminRuntimeVariantList from './AdminRuntimeVariantList';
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
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIFetchKeyButton: () => null,
  BAIGraphQLPropertyFilter: () => null,
}));

describe('AdminRuntimeVariantList', () => {
  it('shows how to add the default variants on a server with none', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Query: () => ({
          adminRuntimeVariants: { totalCount: 0, items: [] },
        }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <AdminRuntimeVariantList
            queryRef={
              {
                variables: {},
              } as PreloadedQuery<AdminRuntimeVariantListQueryType>
            }
            onReload={vi.fn()}
            tableSettings={{} as never}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(await screen.findByText('manager seed apply')).toBeInTheDocument();
    expect(
      screen.getByText('adminRuntimeVariant.EmptyTitle'),
    ).toBeInTheDocument();
  });
});
