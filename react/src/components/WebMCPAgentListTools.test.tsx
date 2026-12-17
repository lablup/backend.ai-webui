/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPAgentListToolsTestQuery } from '../__generated__/WebMCPAgentListToolsTestQuery.graphql';
import WebMCPAgentListTools from './WebMCPAgentListTools';
import { render, waitFor } from '@testing-library/react';
import { BAIWebMCPProvider, type WebMCPToolDescriptor } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const AGENT_A_ID = '00000000-0000-0000-0000-00000000000a';
const AGENT_GONE_ID = '00000000-0000-0000-0000-00000000000b';

const registerTool =
  vi.fn<
    (tool: WebMCPToolDescriptor, options: { signal: AbortSignal }) => void
  >();

const TestRenderer: React.FC<{
  openedAgentId?: string;
  pending?: boolean;
}> = ({ openedAgentId, pending }) => {
  const data = useLazyLoadQuery<WebMCPAgentListToolsTestQuery>(
    graphql`
      query WebMCPAgentListToolsTestQuery @relay_test_operation {
        adminAgents(limit: 10) {
          items {
            ...WebMCPAgentListToolsFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <WebMCPAgentListTools
      agentsFrgmt={data.adminAgents.items}
      page={1}
      pageSize={10}
      total={1}
      pending={pending}
      viewParams={{ tab: 'agents', status: 'ALIVE' }}
      openedAgentId={openedAgentId}
    />
  );
};

const renderTools = ({
  openedAgentId,
  pending,
}: { openedAgentId?: string; pending?: boolean } = {}) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Query: () => ({
        adminAgents: {
          items: [
            {
              entityId: AGENT_A_ID,
              name: 'i-agent-a',
              addr: '10.0.0.1:6001',
              region: 'local',
              architecture: 'x86_64',
              version: '26.9.0',
              firstContactAt: '2026-09-25T00:00:00Z',
              resources: [{ slotName: 'cpu', capacity: '16', used: '2' }],
              resourceGroupId: '00000000-0000-0000-0000-0000000000aa',
              resourceGroup: { name: 'default' },
              status: 'ALIVE',
              schedulable: true,
            },
          ],
        },
      }),
    }),
  );
  return render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={['/admin/resources']}>
        <BAIWebMCPProvider enabled>
          <Suspense fallback={null}>
            <TestRenderer openedAgentId={openedAgentId} pending={pending} />
          </Suspense>
        </BAIWebMCPProvider>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
};

const toolNamed = (name: string) =>
  registerTool.mock.calls.map(([tool]) => tool).find((t) => t.name === name)!;

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(document, 'modelContext', {
    configurable: true,
    get: () => ({ registerTool }),
  });
});

afterEach(() => {
  delete (document as { modelContext?: unknown }).modelContext;
});

describe('WebMCPAgentListTools', () => {
  it('lists agents with their resources and only the default columns', async () => {
    renderTools();
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    const result = (await toolNamed('bai_list_visible_agent').execute({})) as {
      rows: Array<Record<string, unknown>>;
    };
    expect(result.rows[0]).toMatchObject({
      id: 'i-agent-a',
      endpoint: '10.0.0.1:6001',
      resources: [{ slotName: 'cpu', capacity: '16', used: '2' }],
      resourceGroup: 'default',
    });
    expect(result.rows[0]).not.toHaveProperty('version');
  });

  it('reports the open agent from its rendered row', async () => {
    renderTools({ openedAgentId: AGENT_A_ID });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_agent').execute({}),
    ).resolves.toMatchObject({
      current: { id: 'i-agent-a', status: 'ALIVE', path: null },
    });
  });

  it('reports the id of an open agent that left the page', async () => {
    renderTools({ openedAgentId: AGENT_GONE_ID });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_agent').execute({}),
    ).resolves.toEqual({ current: { id: AGENT_GONE_ID, path: null } });
  });

  it('answers null when no drawer is open', async () => {
    renderTools();
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_agent').execute({}),
    ).resolves.toEqual({ current: null });
  });

  it('flags results while the page loads a new view', async () => {
    renderTools({ pending: true });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_list_visible_agent').execute({}),
    ).resolves.toMatchObject({ pending: true });
    await expect(
      toolNamed('bai_get_agent_filter').execute({}),
    ).resolves.toMatchObject({ pending: true });
  });
});
