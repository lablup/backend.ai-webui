/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { AgentListState } from '../../components/AgentList';
import ResourcesPage from './ResourcesPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { startTransition } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { BrowserRouter } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../components/AgentList', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: ({
    listState,
    onReload,
  }: {
    listState: AgentListState;
    onReload: (listState: AgentListState) => void;
  }) => (
    <>
      <button
        onClick={() =>
          onReload({
            ...listState,
            queryParams: { ...listState.queryParams, order: null },
          })
        }
      >
        clear-sort
      </button>
      <div data-testid="agent-list-state">
        {JSON.stringify(listState.queryParams)}
      </div>
    </>
  ),
}));
vi.mock('./components/StorageProxyList', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: () => <div>storage-proxy-list</div>,
}));
vi.mock('./components/ResourceGroupList', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: ({
    queryRef,
    onReload,
  }: {
    queryRef: { variables: Record<string, unknown> };
    onReload: (variables: Record<string, unknown>) => void;
  }) => (
    <button
      onClick={() =>
        onReload({
          ...queryRef.variables,
          orderBy: [{ field: 'NAME', direction: 'ASC' }],
        })
      }
    >
      sort-resource-groups
    </button>
  ),
}));

const renderPage = (search: string) => {
  window.history.replaceState({}, '', `/admin/agent${search}`);
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <BrowserRouter>
          <ResourcesPage />
        </BrowserRouter>
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  return { environment };
};

describe('ResourcesPage', () => {
  it('clears a sort that equals the default order from the URL', async () => {
    const user = userEvent.setup();
    renderPage('?order=-first_contact');

    await user.click(await screen.findByText('clear-sort'));

    await waitFor(() => expect(window.location.search).not.toContain('order='));
  });

  it('loads the resource groups with the status, filter, order and page of the URL', () => {
    const filter = { name: { contains: 'gpu' } };
    const { environment } = renderPage(
      `?${new URLSearchParams({
        tab: 'resourceGroup',
        status: 'INACTIVE',
        filter: JSON.stringify(filter),
        order: '-createdAt',
        current: '2',
      })}`,
    );

    expect(
      environment.mock.getMostRecentOperation().request.variables,
    ).toMatchObject({
      filter: { ...filter, isActive: false },
      orderBy: [{ field: 'CREATED_AT', direction: 'DESC' }],
      limit: 10,
      offset: 10,
    });
  });

  it('keeps the tab and the saved state of each tab while a button action is pending', async () => {
    const user = userEvent.setup();
    renderPage('?status=INACTIVE&filter=x');
    expect(await screen.findByTestId('agent-list-state')).toHaveTextContent(
      '"filter":"x"',
    );

    let settle = () => {};
    act(() => {
      startTransition(async () => {
        await new Promise<void>((resolve) => {
          settle = resolve;
        });
      });
    });

    await user.click(
      screen.getByRole('button', { name: 'general.ResourceGroup' }),
    );
    await waitFor(() =>
      expect(window.location.search).toContain('tab=resourceGroup'),
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    await user.click(await screen.findByText('sort-resource-groups'));
    await waitFor(() => expect(window.location.search).toContain('order=name'));
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(screen.getByText('sort-resource-groups')).toBeInTheDocument();
    expect(screen.queryByTestId('agent-list-state')).not.toBeInTheDocument();

    await act(async () => settle());
    await user.click(screen.getByRole('button', { name: 'agent.Agent' }));

    const agentState = await screen.findByTestId('agent-list-state');
    expect(agentState).toHaveTextContent('"filter":"x"');
    expect(agentState).toHaveTextContent('"status":"INACTIVE"');
    expect(agentState).toHaveTextContent('"order":null');
  });
});
