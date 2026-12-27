/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupDefaultSessionOptionsModalFieldsTestQuery } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalFieldsTestQuery.graphql';
import { BAIApp } from '../../../app-shim';
import ResourceGroupDefaultSessionOptionsModal from './ResourceGroupDefaultSessionOptionsModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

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

vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
  return {
    ...originalModule,
    useCurrentDomain: () => ({ name: 'default', id: 'domain-uuid' }),
  };
});

vi.mock('../../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlotsDetails: () => ({ resourceSlotsInRG: {} }),
  };
});

const Host = () => {
  const data =
    useLazyLoadQuery<ResourceGroupDefaultSessionOptionsModalFieldsTestQuery>(
      graphql`
        query ResourceGroupDefaultSessionOptionsModalFieldsTestQuery(
          $id: UUID!
        ) {
          resourceGroup(id: $id) {
            ...ResourceGroupDefaultSessionOptionsModalFragment
          }
        }
      `,
      { id: '00000000-0000-0000-0000-000000000001' },
    );
  return data.resourceGroup ? (
    <ResourceGroupDefaultSessionOptionsModal
      open
      resourceGroupFrgmt={data.resourceGroup}
      onRequestClose={vi.fn()}
    />
  ) : null;
};

// A non-batch session profile: the batch fields are never rendered.
const renderModal = (kernel: Record<string, unknown> = {}) => {
  const environment = createMockEnvironment();
  const seen: Array<{ name: string; variables: Record<string, any> }> = [];
  const resolve = (operation: OperationDescriptor) => {
    seen.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    environment.mock.queueOperationResolver((next) => resolve(next));
    return MockPayloadGenerator.generate(operation, {
      ResourceGroup: () => ({ name: 'rg-a' }),
      SessionProfile: () => ({
        id: 'U2Vzc2lvblByb2ZpbGU6YQ==',
        entityId: '00000000-0000-0000-0000-0000000000b1',
        clusterMode: 'SINGLE_NODE',
      }),
      SessionProfileKernel: () => ({
        imageId: null,
        sharedMemory: null,
        resources: [{ slotName: 'cpu', quantity: '1' }],
        startupCommand: null,
        bootstrapScript: null,
        batchTimeoutSeconds: null,
        image: null,
        ...kernel,
      }),
    });
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BAIApp>
        <Suspense fallback={null}>
          <Host />
        </Suspense>
      </BAIApp>
    </RelayEnvironmentProvider>,
  );
  return { seen };
};

const sentKernel = async (seen: ReturnType<typeof renderModal>['seen']) =>
  waitFor(() => {
    const sent = seen.find((operation) => operation.name.endsWith('Mutation'));
    expect(sent).toBeDefined();
    return sent!.variables.input.kernel;
  });

const STORED_SIZES = {
  sharedMemory: 100000000,
  resources: [
    { slotName: 'cpu', quantity: '1' },
    { slotName: 'mem', quantity: '1077000000' },
  ],
};

describe('ResourceGroupDefaultSessionOptionsModal with the real session fields', () => {
  it('sends nothing for the batch box a non-batch profile does not render', async () => {
    const user = userEvent.setup();
    const { seen } = renderModal();

    await screen.findByRole('spinbutton', { name: /CPU|cpu/i });
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    // Saving an untouched form sends nothing.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(
      seen.filter((operation) => operation.name.endsWith('Mutation')),
    ).toEqual([]);
  });

  it('keeps the stored memory sizes when only the CPU is edited', async () => {
    const user = userEvent.setup();
    const { seen } = renderModal(STORED_SIZES);

    const cpu = await screen.findByRole('spinbutton', { name: 'CPU' });
    await user.clear(cpu);
    await user.type(cpu, '2');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    const kernel = await sentKernel(seen);
    expect(kernel.sharedMemory).toBe(100000000);
    expect(kernel.resources).toEqual([
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '1077000000' },
    ]);
  });

  it('sends the bytes of the memory typed in GiB', async () => {
    const user = userEvent.setup();
    const { seen } = renderModal(STORED_SIZES);

    await screen.findByRole('spinbutton', { name: 'CPU' });
    // CPU, MEM, SHMEM.
    const mem = screen.getAllByRole('spinbutton')[1];
    await user.clear(mem);
    await user.type(mem, '2g');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    const kernel = await sentKernel(seen);
    expect(kernel.resources).toContainEqual({
      slotName: 'mem',
      quantity: '2147483648',
    });
  });
});
