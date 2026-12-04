/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIRuntimeVariantSelect from './BAIRuntimeVariantSelect';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it } from 'vitest';

const flush = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });

describe('BAIRuntimeVariantSelect options', () => {
  it('shows the loading state, not the empty state, until the open fetch returns', async () => {
    const environment = createMockEnvironment();
    const user = userEvent.setup();

    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback="Suspended">
          <BAIRuntimeVariantSelect label="Runtime" />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Runtime' }));
    await flush();

    expect(screen.getAllByText('Loading...').length).toBeGreaterThan(0);
    expect(screen.queryByText('No results')).not.toBeInTheDocument();

    const operation = environment.mock.findOperation(
      (op) =>
        op.request.node.params.name === 'BAIRuntimeVariantSelectPaginatedQuery',
    );
    await act(async () => {
      environment.mock.resolve(
        operation,
        MockPayloadGenerator.generate(operation, {
          Query: () => ({
            runtimeVariants: {
              count: 1,
              edges: [
                {
                  node: {
                    id: 'UnVudGltZVZhcmlhbnQ6MQ==',
                    entityId: '00000000-0000-0000-0000-000000000001',
                    name: 'vllm',
                    readsVfolderConfigFiles: false,
                  },
                },
              ],
            },
          }),
        }),
      );
    });
    await flush();

    expect(screen.getByText('vllm')).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
