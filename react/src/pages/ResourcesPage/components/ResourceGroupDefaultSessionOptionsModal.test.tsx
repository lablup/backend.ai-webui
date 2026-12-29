/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupDefaultSessionOptionsModalTestQuery } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalTestQuery.graphql';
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
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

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

vi.mock('../../../hooks/backendai', () => ({
  useResourceSlotsDetails: () => ({
    resourceSlotsInRG: {},
    mergedResourceSlots: {},
    isLoading: false,
  }),
}));

// The real fields read the slot list over REST and the image list; a button
// sets the one session profile value these tests change.
vi.mock('./ResourceGroupSessionExecutionSpecFields', async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import('./ResourceGroupSessionExecutionSpecFields')
    >();
  const { Form } = await import('../../../form-engine');
  const SetMultiNode = ({ onChange }: { onChange?: (v: string) => void }) => (
    <button type="button" onClick={() => onChange?.('MULTI_NODE')}>
      set-multi-node
    </button>
  );
  return {
    ...original,
    SessionExecutionSpecFormFields: ({
      clusterModeName,
    }: {
      clusterModeName: string;
    }) => (
      <Form.Item name={clusterModeName}>
        <SetMultiNode />
      </Form.Item>
    ),
  };
});

const SESSION_ID = '00000000-0000-0000-0000-0000000000b1';

const Host = () => {
  const data =
    useLazyLoadQuery<ResourceGroupDefaultSessionOptionsModalTestQuery>(
      graphql`
        query ResourceGroupDefaultSessionOptionsModalTestQuery($id: UUID!) {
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

const renderModal = (failingOperation?: string) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const seen: Array<{ name: string; variables: Record<string, any> }> = [];
  const resolve = (operation: OperationDescriptor) => {
    const name = operation.request.node.params.name;
    seen.push({ name, variables: operation.request.variables });
    environment.mock.queueOperationResolver((next) => resolve(next));
    if (name === failingOperation) return new Error('mutation failed');
    return MockPayloadGenerator.generate(operation, {
      ResourceGroup: () => ({ name: 'rg-a' }),
      SessionProfile: () => ({
        id: 'U2Vzc2lvblByb2ZpbGU6YQ==',
        entityId: SESSION_ID,
        clusterMode: 'SINGLE_NODE',
      }),
      SessionProfileKernel: () => ({
        imageId: null,
        sharedMemory: null,
        resources: [],
        startupCommand: null,
        bootstrapScript: null,
        batchTimeoutSeconds: null,
        image: null,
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
  const mutations = () =>
    seen
      .filter((operation) => operation.name.endsWith('Mutation'))
      .map((operation) => operation.name);
  return { seen, mutations };
};

const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: /button.Save/ }));

describe('ResourceGroupDefaultSessionOptionsModal save', () => {
  it('sends only the session profile', async () => {
    const user = userEvent.setup();
    const { seen, mutations } = renderModal();
    await user.click(await screen.findByText('set-multi-node'));
    await save(user);

    await waitFor(() =>
      expect(mutations()).toEqual([
        'ResourceGroupDefaultSessionOptionsModalSessionMutation',
      ]),
    );
    const sent = seen.find((operation) =>
      operation.name.endsWith('SessionMutation'),
    );
    expect(sent?.variables.id).toBe(SESSION_ID);
    expect(sent?.variables.input.clusterMode).toBe('MULTI_NODE');
  });

  it('offers no scheduling profile value', async () => {
    renderModal();
    expect(await screen.findByText('set-multi-node')).toBeInTheDocument();
    expect(screen.queryByRole('spinbutton', { name: 'session.Priority' })).toBe(
      null,
    );
    expect(screen.queryByText('resourceGroup.SchedulerOptions')).toBe(null);
  });
});
