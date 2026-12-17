/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { AgentListState } from '../../components/AgentList';
import ResourcesPage from './ResourcesPage';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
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
  ),
}));
vi.mock('./components/StorageProxyList', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: () => <div>storage-proxy-list</div>,
}));
vi.mock('./components/ResourceGroupList', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  default: () => <div>resource-group-list</div>,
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
});
