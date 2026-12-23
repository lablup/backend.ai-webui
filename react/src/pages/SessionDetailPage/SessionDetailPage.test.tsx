/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SessionDetailPage from './SessionDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ _config: {} }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'viewer-uuid' }, vi.fn()],
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'default' }),
}));
vi.mock('../../hooks/useIsProjectAgnosticPage', () => ({
  useIsProjectAgnosticPage: () => false,
}));

// Children with their own queries, settings or client calls.
const { stub } = vi.hoisted(() => ({
  stub: (testId: string) => async () => {
    const React = await import('react');
    return {
      default: () => React.createElement('div', { 'data-testid': testId }),
    };
  },
}));
vi.mock('../../components/AutoUpdateFetchKeyButton', stub('refresh'));
vi.mock(
  '../../components/ComputeSessionNodeItems/SessionActionButtons',
  stub('actions'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/SessionStatusBadge',
  stub('status'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/EditableSessionName',
  stub('name'),
);
vi.mock(
  '../../components/ComputeSessionNodeItems/ConnectedKernelList',
  stub('kernels'),
);
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIImageNodeSimpleTagV2: () => null,
}));

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

const renderPage = (sessionId = SESSION_ID, search = '') => {
  const environment = createMockEnvironment();
  const onUrlUpdate = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={search} onUrlUpdate={onUrlUpdate}>
        <MemoryRouter
          initialEntries={[`/project/default/session/${sessionId}`]}
        >
          <Routes>
            <Route
              path="/project/:projectName/session/:sessionId"
              element={
                <Suspense fallback="loading">
                  <SessionDetailPage />
                </Suspense>
              }
            />
          </Routes>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  return { environment, onUrlUpdate };
};

const resolveSession = (
  environment: ReturnType<typeof createMockEnvironment>,
  ownerId: string,
) =>
  act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        Session: () => ({
          entityId: SESSION_ID,
          name: 'train-batch-01',
          state: 'RUNNING',
          sessionType: 'BATCH',
          priority: 7,
          startedAt: '2026-12-23T00:00:00Z',
          project: { entityId: 'project-id' },
          user: { entityId: ownerId, email: 'owner@example.com' },
          resourceGroup: { name: 'gpu-group' },
          mainKernelGroup: {
            imageName: 'python:3.12',
            startupCommand: 'python train.py',
            image: null,
          },
        }),
      }),
    );
  });

const failSession = (
  environment: ReturnType<typeof createMockEnvironment>,
  code: string,
) =>
  act(async () => {
    const operation = environment.mock.getMostRecentOperation();
    environment.mock.resolve(operation, {
      data: { session: null },
      errors: [
        { message: code, path: ['session'], extensions: { code } } as any,
      ],
    });
  });

describe('SessionDetailPage', () => {
  it('shows the execution info of the session', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'viewer-uuid');

    expect(screen.getByText(SESSION_ID)).toBeInTheDocument();
    expect(screen.getByText('python train.py')).toBeInTheDocument();
    expect(screen.getByText('python:3.12')).toBeInTheDocument();
    expect(screen.getByText('gpu-group')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.queryByText('session.Owner')).not.toBeInTheDocument();
    expect(screen.queryByText('session.NotInProject')).not.toBeInTheDocument();
  });

  it('shows the owner of another user’s session', async () => {
    const { environment } = renderPage();
    await resolveSession(environment, 'someone-else');

    expect(screen.getByText('session.Owner')).toBeInTheDocument();
    expect(screen.getByText('owner@example.com')).toBeInTheDocument();
  });

  it('keeps the selected tab in the URL', async () => {
    const { environment, onUrlUpdate } = renderPage();
    await resolveSession(environment, 'viewer-uuid');

    await userEvent.click(
      screen.getByRole('button', { name: 'kernel.Kernels' }),
    );

    expect(await screen.findByTestId('kernels')).toBeInTheDocument();
    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('tab')).toBe(
      'kernels',
    );
  });

  it('opens the tab the URL names', async () => {
    const { environment } = renderPage(SESSION_ID, '?tab=kernels');
    await resolveSession(environment, 'viewer-uuid');

    expect(screen.getByTestId('kernels')).toBeInTheDocument();
  });

  it.each(['session_read_forbidden', 'session_read_not-found'])(
    'shows a notice for %s',
    async (code) => {
      const { environment } = renderPage();
      await failSession(environment, code);

      expect(screen.getByText('session.SessionNotFound')).toBeInTheDocument();
    },
  );

  it('shows the notice for an address that is not a UUID', async () => {
    const { environment } = renderPage('not-a-uuid');
    await act(async () => {
      environment.mock.resolveMostRecentOperation({ data: {} });
    });

    expect(screen.getByText('session.SessionNotFound')).toBeInTheDocument();
  });
});
