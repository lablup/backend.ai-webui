/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPSessionListToolsTestQuery } from '../../../__generated__/WebMCPSessionListToolsTestQuery.graphql';
import WebMCPSessionListTools from './WebMCPSessionListTools';
import { render, waitFor } from '@testing-library/react';
import {
  BAIWebMCPProvider,
  type BAITableColumnOverrideRecord,
  type WebMCPToolDescriptor,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ _config: {} }),
}));
vi.mock('../../../hooks/useWebUIConfig', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../hooks/useWebUIConfig')>();
  const { getDefaultLoginConfig } = await import('../../../helper/loginConfig');
  return {
    ...actual,
    useEffectiveLoginConfig: () => ({
      ...getDefaultLoginConfig(),
      hideAgents: false,
    }),
  };
});
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
}));

const registerTool =
  vi.fn<
    (tool: WebMCPToolDescriptor, options: { signal: AbortSignal }) => void
  >();
const modelContextGetter = vi.fn(() => ({ registerTool }));

const SESSION_A = '11111111-1111-1111-1111-111111111111';
const SESSION_B = '22222222-2222-2222-2222-222222222222';

const TestRenderer: React.FC<{
  columnOverrides?: BAITableColumnOverrideRecord;
}> = ({ columnOverrides }) => {
  const data = useLazyLoadQuery<WebMCPSessionListToolsTestQuery>(
    graphql`
      query WebMCPSessionListToolsTestQuery @relay_test_operation {
        mySessions(limit: 10) {
          items {
            ...WebMCPSessionListToolsFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <WebMCPSessionListTools
      sessionsFrgmt={_.compact(data.mySessions.items)}
      columnOverrides={columnOverrides}
      page={2}
      pageSize={10}
      total={12}
      viewParams={{
        type: 'batch',
        statusCategory: 'running',
        filter: '{"name":{"contains":"train"}}',
        order: null,
      }}
    />
  );
};

const renderTools = ({
  enabled = true,
  search = '',
  columnOverrides,
}: {
  enabled?: boolean;
  search?: string;
  columnOverrides?: BAITableColumnOverrideRecord;
} = {}) => {
  window.history.replaceState({}, '', `/project/default/session${search}`);
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Query: () => ({
        mySessions: {
          items: [
            {
              id: 'g-a',
              entityId: SESSION_A,
              name: 'train',
              state: 'RUNNING',
              tier: 10,
              priority: 5,
              sessionType: 'BATCH',
              kernels: { items: [{ agent: { name: 'i-agent' } }] },
            },
            {
              id: 'g-b',
              entityId: SESSION_B,
              name: 'eval',
              state: 'PENDING',
              tier: 10,
              priority: 5,
              sessionType: 'BATCH',
              kernels: { items: [] },
            },
          ],
        },
      }),
    }),
  );
  return render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={[`/project/default/session${search}`]}>
        <BAIWebMCPProvider enabled={enabled}>
          <Suspense fallback={null}>
            <TestRenderer columnOverrides={columnOverrides} />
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
    get: modelContextGetter,
  });
});

afterEach(() => {
  delete (document as { modelContext?: unknown }).modelContext;
});

describe('WebMCPSessionListTools', () => {
  it('registers nothing and never probes the browser when WebMCP is off', async () => {
    const { container } = renderTools({ enabled: false });
    await waitFor(() => expect(container).toBeEmptyDOMElement());

    expect(modelContextGetter).not.toHaveBeenCalled();
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('registers the read-only session triple', async () => {
    renderTools();

    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));
    expect(registerTool.mock.calls.map(([tool]) => tool.name).sort()).toEqual([
      'bai_get_current_session',
      'bai_get_session_filter',
      'bai_list_visible_session',
    ]);
    for (const [tool] of registerTool.mock.calls) {
      expect(tool.annotations).toEqual({
        readOnlyHint: true,
        untrustedContentHint: true,
      });
      expect(tool.inputSchema.additionalProperties).toBe(false);
    }
  });

  it('lists the rendered rows with only the columns shown by default', async () => {
    renderTools();
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_list_visible_session').execute({}),
    ).resolves.toEqual({
      rows: [
        {
          id: SESSION_A,
          name: 'train',
          status: 'RUNNING',
          tier: 10,
          priority: 5,
          agentNames: 'i-agent',
        },
        {
          id: SESSION_B,
          name: 'eval',
          status: 'PENDING',
          tier: 10,
          priority: 5,
          agentNames: '',
        },
      ],
      count: 2,
      page: 2,
      pageSize: 10,
      total: 12,
    });
  });

  it('flags every read while the URL is ahead of the rendered view', async () => {
    renderTools({ search: `?sessionDetail=${SESSION_A}` });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_list_visible_session').execute({}),
    ).resolves.not.toHaveProperty('pending');
    await expect(
      toolNamed('bai_get_current_session').execute({}),
    ).resolves.not.toHaveProperty('pending');

    // What a same-page `bai_navigate` leaves while its transition is suspended.
    window.history.replaceState({}, '', '/project/default/session?current=3');

    await expect(
      toolNamed('bai_list_visible_session').execute({}),
    ).resolves.toMatchObject({ pending: true });
    await expect(
      toolNamed('bai_get_session_filter').execute({}),
    ).resolves.toMatchObject({ pending: true });
    await expect(
      toolNamed('bai_get_current_session').execute({}),
    ).resolves.toMatchObject({ pending: true, current: { id: SESSION_A } });
  });

  it('does not take an encoding difference for a lagging view', async () => {
    renderTools({
      search: '?filter=%7B%22name%22%3A%7B%22contains%22%3A%22train%22%7D%7D',
    });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_list_visible_session').execute({}),
    ).resolves.not.toHaveProperty('pending');
  });

  it('follows the user column settings', async () => {
    renderTools({
      columnOverrides: {
        sessionType: { hidden: false },
        state: { hidden: true },
      },
    });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    const result = (await toolNamed('bai_list_visible_session').execute(
      {},
    )) as { rows: Array<Record<string, unknown>> };
    expect(result.rows[0]).toEqual({
      id: SESSION_A,
      name: 'train',
      tier: 10,
      priority: 5,
      type: 'BATCH',
      agentNames: 'i-agent',
    });
  });

  it('reports the view as a path bai_navigate can reopen', async () => {
    renderTools();
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_session_filter').execute({}),
    ).resolves.toEqual({
      path: '/project/default/session?type=batch&statusCategory=running&filter=%7B%22name%22%3A%7B%22contains%22%3A%22train%22%7D%7D&current=2&pageSize=10',
      searchParams: {
        type: 'batch',
        statusCategory: 'running',
        filter: '{"name":{"contains":"train"}}',
        current: '2',
        pageSize: '10',
      },
    });
  });

  it('reports the session whose drawer is open, or null', async () => {
    renderTools({ search: `?type=batch&sessionDetail=${SESSION_B}` });
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_session').execute({}),
    ).resolves.toEqual({
      current: {
        id: SESSION_B,
        name: 'eval',
        status: 'PENDING',
        tier: 10,
        priority: 5,
        agentNames: '',
        path: `/project/default/session?type=batch&sessionDetail=${SESSION_B}`,
      },
    });
  });

  it('answers null when no drawer is open', async () => {
    renderTools();
    await waitFor(() => expect(registerTool).toHaveBeenCalledTimes(3));

    await expect(
      toolNamed('bai_get_current_session').execute({}),
    ).resolves.toEqual({ current: null });
  });
});
