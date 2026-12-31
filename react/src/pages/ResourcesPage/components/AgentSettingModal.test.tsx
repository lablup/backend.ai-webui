/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AgentSettingModalQuery } from '../../../__generated__/AgentSettingModalQuery.graphql';
import type { AgentSettingModalTestQuery } from '../../../__generated__/AgentSettingModalTestQuery.graphql';
import AgentSettingModal, { AgentSettingQuery } from './AgentSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  loadQuery,
  type PreloadedQuery,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// The select reads its own fragment; only the picked group matters.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIAdminResourceGroupSelect: ({
    value,
    onChange,
  }: {
    value?: string;
    onChange?: (value: string) => void;
  }) => <button onClick={() => onChange?.('gpu')}>group: {value}</button>,
}));

const Harness: React.FC<{
  queryRef: PreloadedQuery<AgentSettingModalQuery>;
  onRequestClose: (success?: boolean) => void;
}> = ({ queryRef, onRequestClose }) => {
  const { agent_nodes } = useLazyLoadQuery<AgentSettingModalTestQuery>(
    graphql`
      query AgentSettingModalTestQuery @relay_test_operation {
        agent_nodes(first: 1) {
          edges {
            node {
              scaling_group
              ...AgentSettingModalFragment
            }
          }
        }
      }
    `,
    {},
  );
  const agent = agent_nodes?.edges[0]?.node;
  return (
    <>
      <div>listed: {agent?.scaling_group}</div>
      <AgentSettingModal
        open
        queryRef={queryRef}
        agentNodeFrgmt={agent}
        onRequestClose={onRequestClose}
      />
    </>
  );
};

const submit = async () => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  const queryRef = loadQuery<AgentSettingModalQuery>(
    environment,
    AgentSettingQuery,
    {},
  );
  environment.mock.resolveMostRecentOperation((operation) =>
    MockPayloadGenerator.generate(operation),
  );
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      AgentConnection: () => ({
        edges: [
          {
            node: {
              id: btoa('AgentNode:agent'),
              scaling_group: 'default',
              schedulable: true,
            },
          },
        ],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness queryRef={queryRef} onRequestClose={onRequestClose} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await user.click(
    await screen.findByRole('button', { name: 'group: default' }),
  );
  await user.click(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  return { environment, user, onRequestClose };
};
type Environment = ReturnType<typeof createMockEnvironment>;

const failures: Array<[string, (environment: Environment) => void]> = [
  [
    'the manager refuses it',
    (environment) =>
      environment.mock.resolveMostRecentOperation({
        data: { modify_agent: { ok: false, msg: 'not allowed' } },
      }),
  ],
  [
    'the payload is null',
    (environment) =>
      environment.mock.resolveMostRecentOperation({
        data: { modify_agent: null },
        errors: [{ message: 'not allowed' }] as never,
      }),
  ],
  [
    'the request is rejected',
    (environment) =>
      environment.mock.rejectMostRecentOperation(
        Object.assign(new Error('No data returned for operation `X`'), {
          source: { errors: [{ message: 'not allowed' }] },
        }),
      ),
  ],
];

describe('AgentSettingModal save (#11799)', () => {
  beforeEach(() => {
    message.success.mockReset();
    message.error.mockReset();
  });

  it('closes and updates the listed agent after a successful save', async () => {
    const { environment, user, onRequestClose } = await submit();
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: { modify_agent: { ok: true, msg: '' } },
      }),
    );
    expect(onRequestClose).toHaveBeenCalledExactlyOnceWith(true);
    expect(message.success).toHaveBeenCalledTimes(1);
    expect(screen.getByText('listed: gpu')).toBeInTheDocument();
  });

  it.each(failures)(
    'keeps the input, the listed agent and shows the reason when %s',
    async (_name, fail) => {
      const { environment, onRequestClose } = await submit();
      await act(async () => fail(environment));

      expect(message.error).toHaveBeenCalledExactlyOnceWith('not allowed');
      expect(onRequestClose).not.toHaveBeenCalled();
      expect(
        screen.getByRole('button', { name: 'group: gpu' }),
      ).toBeInTheDocument();
      expect(screen.getByText('listed: default')).toBeInTheDocument();
    },
  );
});
