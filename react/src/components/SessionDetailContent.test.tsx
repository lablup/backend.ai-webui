/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import { ProjectContextOrNull } from '../types/projectContext';
import SessionDetailContent from './SessionDetailContent';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3413).
 *
 * SessionDetailContent is alert tier: `project` is required; with `null`
 * (super-admin pages) the component renders WITHOUT throwing and the
 * `session.NotInProject` comparison is suppressed; with a non-null project
 * the alert renders exactly when the session belongs to a different project.
 * These tests exercise external behavior only: rendered output given props.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: {},
    }),
    useWebUINavigate: () => vi.fn(),
  };
});

vi.mock('../hooks/useIsDomainAdmin', () => ({
  useEffectiveUserRole: () => 'user',
}));
vi.mock('../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/backendai')>();
  return {
    ...originalModule,
    useCurrentUserInfo: () => [{ uuid: 'session-user-uuid' }, vi.fn()],
    useCurrentUserRole: () => 'user',
    useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
  };
});

// Decoy ambient project: the component must never read it. Its id matches the
// session's project, so if the component compared against the ambient value
// the mismatch alert below would NOT render — surfacing the regression.
vi.mock('../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'session-project-id',
      name: 'ambient-project-name',
    }),
  };
});

// Presentational children with their own hooks/queries are stubbed — this
// test covers only the alert-tier contract of SessionDetailContent itself.
const { stubComponent } = vi.hoisted(() => ({
  stubComponent: (testId: string) => async () => {
    const React = await import('react');
    return {
      default: () => React.createElement('div', { 'data-testid': testId }),
    };
  },
}));
vi.mock(
  './ComputeSessionNodeItems/EditableSessionName',
  stubComponent('mock-editable-session-name'),
);
vi.mock(
  './ComputeSessionNodeItems/SessionActionButtons',
  stubComponent('mock-session-action-buttons'),
);
vi.mock(
  './ComputeSessionNodeItems/SessionStatusBadge',
  stubComponent('mock-session-status-badge'),
);
vi.mock(
  './ComputeSessionNodeItems/SessionReservation',
  stubComponent('mock-session-reservation'),
);
vi.mock(
  './ComputeSessionNodeItems/SessionIdleChecks',
  stubComponent('mock-session-idle-checks'),
);
vi.mock(
  './ComputeSessionNodeItems/SessionCurrentUsage',
  stubComponent('mock-session-current-usage'),
);
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    BAIImageNodeSimpleTagV2: () =>
      React.createElement('div', {
        'data-testid': 'mock-image-node-simple-tag',
      }),
  };
});
vi.mock(
  './SessionSchedulingHistoryModal',
  stubComponent('mock-session-scheduling-history-modal'),
);

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

const renderSessionDetail = (project: ProjectContextOrNull) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation: any) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({
        id: btoa('Session:11111111-1111-4111-8111-111111111111'),
        entityId: SESSION_ID,
        name: 'test-session',
        project: { entityId: 'session-project-id' },
        user: { entityId: 'session-user-uuid', email: 'user@example.com' },
        state: 'RUNNING',
        sessionType: 'INTERACTIVE',
        createdAt: '2026-07-29T00:00:00Z',
        resourceAllocation: { requested: [], used: [] },
        mainKernelGroup: null,
        idleChecks: { items: [] },
        dependencies: [],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider
        router={createMemoryRouter([
          {
            path: '*',
            element: (
              <Suspense fallback={null}>
                <SessionDetailContent id={SESSION_ID} project={project} />
              </Suspense>
            ),
          },
        ])}
      />
    </RelayEnvironmentProvider>,
  );
};

describe('SessionDetailContent project prop contract (ADR-0001, FR-3413)', () => {
  it('renders without throwing and without the mismatch alert when project is null', async () => {
    renderSessionDetail(null);

    // Renders session content instead of throwing "Project ID is required".
    expect(await screen.findByText(SESSION_ID)).toBeInTheDocument();
    expect(screen.queryByText('session.NotInProject')).not.toBeInTheDocument();
  });

  it('renders the mismatch alert when the passed project differs from the session project', async () => {
    renderSessionDetail({
      id: 'passed-other-project-id',
      name: 'passed-other-project',
    });

    expect(await screen.findByText('session.NotInProject')).toBeInTheDocument();
  });

  it('renders no mismatch alert when the passed project matches the session project', async () => {
    renderSessionDetail({
      id: 'session-project-id',
      name: 'session-project',
    });

    expect(await screen.findByText(SESSION_ID)).toBeInTheDocument();
    expect(screen.queryByText('session.NotInProject')).not.toBeInTheDocument();
  });
});
