/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useRuntimeParameterSchema } from './useRuntimeParameterSchema';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { expect, it } from 'vitest';

const Section = () => (
  <p>
    {useRuntimeParameterSchema('vllm')
      ?.flatMap((group) => group.params)
      .map((param) => param.name)
      .join()}
  </p>
);

it('waits for the current list instead of swapping it under the form', async () => {
  const environment = createMockEnvironment();
  const open = () =>
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback="loading">
          <Section />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
  const answer = (name: string) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          RuntimeVariant: () => ({ entityId: 'variant-1', name: 'vllm' }),
          RuntimeVariantPreset: () => ({ id: name, name }),
        }),
      );
    });

  const first = open();
  await answer('dtype');
  await answer('dtype');
  await screen.findByText('dtype');
  first.unmount();

  // A preset was created in between.
  open();
  expect(screen.getByText('loading')).toBeInTheDocument();
  await answer('max-model-len');
  await screen.findByText('max-model-len');
  expect(environment.mock.getAllOperations()).toHaveLength(0);
});
