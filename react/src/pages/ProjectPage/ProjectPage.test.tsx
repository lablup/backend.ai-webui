/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ProjectPage from './ProjectPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { commitLocalUpdate, RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { message, columnOverrides } = vi.hoisted(() => ({
  message: { success: vi.fn(), error: vi.fn() },
  columnOverrides: { current: {} as Record<string, { hidden: boolean }> },
}));

vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message }) },
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [columnOverrides.current, vi.fn()],
}));
vi.mock('../../hooks/useCSVExport', () => ({
  useCSVExport: () => ({ supportedFields: [], exportCSV: vi.fn() }),
}));
// They ask the manager client, which this list does not.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIProjectSettingModal: () => null,
  BAIProjectBulkEditModal: () => null,
}));
vi.mock('./components/ProjectMembersModal', () => ({ default: () => null }));

const renderPage = async (
  desiredState: 'PURGED' | null,
  { state = 'DELETED', searchParams = '?status=inactive' } = {},
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ProjectPage: () => ({
        totalCount: 1,
        items: [
          {
            id: 'Project:1',
            entityId: 'p1',
            name: 'alpha',
            type: 'GENERAL',
            state,
            desiredState,
          },
        ],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={searchParams} hasMemory>
        <Suspense fallback={null}>
          <ProjectPage />
        </Suspense>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await screen.findAllByText('alpha');
  return environment;
};

const operationNames = (
  environment: ReturnType<typeof createMockEnvironment>,
) =>
  environment.mock
    .getAllOperations()
    .map((operation) => operation.request.node.params.name);

describe('ProjectPage purge', () => {
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  });
  beforeEach(() => {
    message.success.mockClear();
    columnOverrides.current = {};
  });

  it('marks a project being purged and refetches the list once it is gone', async () => {
    const environment = await renderPage('PURGED');

    expect(screen.getByText('general.Deleting')).toBeInTheDocument();
    expect(screen.getByTestId('bai-name-action-purge')).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    await waitFor(
      () =>
        expect(operationNames(environment)).toEqual([
          'ProjectPagePurgingQuery',
        ]),
      { timeout: 3000 },
    );
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables).toEqual({ ids: ['Project:1'] });
    act(() => {
      environment.mock.resolve(operation, { data: { nodes: [null] } });
    });

    await waitFor(() =>
      expect(operationNames(environment)).toContain('ProjectPageQuery'),
    );
  });

  it('asks for nothing while no project is being purged', async () => {
    const environment = await renderPage(null);

    await new Promise((resolve) => setTimeout(resolve, 2500));

    expect(screen.queryByText('general.Deleting')).not.toBeInTheDocument();
    expect(operationNames(environment)).toEqual([]);
  });

  it('says the deletion was requested', async () => {
    const user = userEvent.setup();
    const environment = await renderPage(null);

    await user.click(screen.getByTestId('bai-name-action-purge'));
    await user.type(await screen.findByPlaceholderText('alpha'), 'alpha');
    const dialog = await screen.findByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: 'project.Purge' }),
    );
    await waitFor(() =>
      expect(operationNames(environment)).toContain('ProjectPagePurgeMutation'),
    );
    act(() => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation),
      );
    });

    await waitFor(() =>
      expect(message.success).toHaveBeenCalledWith(
        'project.ProjectPurgeRequested',
      ),
    );
  });

  it('disables members and deactivate of a ready project whose purge is requested', async () => {
    await renderPage('PURGED', { state: 'READY', searchParams: '' });

    ['members', 'deactivate', 'edit', 'set-project-admin'].forEach((key) =>
      expect(screen.getByTestId(`bai-name-action-${key}`)).toHaveAttribute(
        'aria-disabled',
        'true',
      ),
    );
  });

  it('shows the same status in the status column', async () => {
    columnOverrides.current = { state: { hidden: false } };
    await renderPage('PURGED');

    // BUI's own i18n instance is not mocked: its keys show as they are.
    expect(
      screen.getByText('comp:BAIProjectTable.Purging'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('comp:BAIProjectTable.Inactive'),
    ).not.toBeInTheDocument();
  });

  it('goes back to the last page from a page past the end', async () => {
    const environment = await renderPage(null, {
      searchParams: '?status=inactive&current=3',
    });

    await waitFor(() =>
      expect(
        environment.mock.getMostRecentOperation().request.variables,
      ).toMatchObject({ offset: 0 }),
    );
  });

  it('drops a project that is gone from the selection', async () => {
    const user = userEvent.setup();
    const environment = await renderPage(null);
    await user.click(screen.getAllByRole('checkbox')[1]);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();

    act(() => {
      commitLocalUpdate(environment, (store) => {
        store.get('Project:1')!.setValue('PURGED', 'desiredState');
      });
    });
    await waitFor(
      () =>
        expect(operationNames(environment)).toContain(
          'ProjectPagePurgingQuery',
        ),
      { timeout: 3000 },
    );
    act(() => {
      environment.mock.resolve(environment.mock.getMostRecentOperation(), {
        data: { nodes: [null] },
      });
    });

    await waitFor(() =>
      expect(screen.getAllByRole('checkbox')[1]).not.toBeChecked(),
    );
  });
});
