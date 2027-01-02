/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Tests for the FR-3414 gating of the globally-mounted "no resource group in
 * this project" banner: it is a project-scoped warning, so it must never
 * render on the project-agnostic routes, and keep its existing behavior
 * (render only when the project has no resource group) elsewhere.
 */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../__test__/fakeResourceGroups';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import NoResourceGroupAlert from './NoResourceGroupAlert';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { atom, createStore, useAtomValue } from 'jotai';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import {
  type MockedFunction,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

vi.mock('../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: vi.fn(() => ({ name: 'default', id: 'p-1' })),
}));

// Deterministic translations: assert on the raw key. Partial mock — BAIAlert
// (backend.ai-ui) pulls `initReactI18next` from the same module at import
// time, so the rest of the module must stay real.
vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const mockedUseCurrentProjectValue =
  useCurrentProjectValue as unknown as MockedFunction<
    () => { name: string | null; id: string | null }
  >;

const ALERT_TEXT = 'resourceGroup.NoScalingGroupAssignedToThisProject';

const USABLE: FakeResourceGroup[] = [{ name: 'default', usable: true }];
const PROJECT_ONLY: FakeResourceGroup[] = [
  { name: 'project-only', usable: false },
];

type Answer = FakeResourceGroup[] | 'unreadable' | 'failed';

const renderAt = async (
  path: string,
  handle?: Record<string, unknown>,
  answer: Answer = PROJECT_ONLY,
) => {
  const environment = createMockEnvironment();
  const queries: string[] = [];
  environment.mock.queueOperationResolver((operation) => {
    queries.push(operation.request.node.params.text ?? '');
    if (answer === 'unreadable') return { data: { project: null } };
    if (answer === 'failed') {
      return {
        data: { project: null },
        errors: [{ message: 'forbidden', path: ['project'] }],
      };
    }
    return MockPayloadGenerator.generate(operation, {
      ...fakeResourceGroupResolvers(answer),
    });
  });
  const router = createMemoryRouter(
    [
      {
        path,
        element: (
          <Suspense fallback={null}>
            <NoResourceGroupAlert />
          </Suspense>
        ),
        handle,
      },
    ],
    { initialEntries: [path] },
  );
  await act(async () => {
    render(
      <RelayEnvironmentProvider environment={environment}>
        <RouterProvider router={router} useTransitions={false} />
      </RelayEnvironmentProvider>,
    );
  });
  return { queries };
};

const SESSION_PAGE = { scope: 'project', menuKey: 'session' };

describe('NoResourceGroupAlert', () => {
  beforeEach(() => {
    mockedUseCurrentProjectValue.mockImplementation(() => ({
      name: 'default',
      id: 'p-1',
    }));
  });

  it('says there is none when the project has no usable resource group', async () => {
    const { queries } = await renderAt(
      '/project/default/session',
      SESSION_PAGE,
    );
    expect(screen.getByText(ALERT_TEXT)).toBeInTheDocument();
    expect(queries).toHaveLength(1);
    expect(queries[0]).toContain('usableResourceGroups');
  });

  it.each<[string, Answer]>([
    ['a usable resource group exists', USABLE],
    ['the project is not readable', 'unreadable'],
    ['the query fails', 'failed'],
  ])('renders nothing when %s', async (_name, answer) => {
    const { queries } = await renderAt(
      '/project/default/session',
      SESSION_PAGE,
      answer,
    );
    expect(queries).toHaveLength(1);
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument();
  });

  it('renders nothing when the project comes without its groups', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: { project: { id: 'project-node-id' } },
    }));
    const onError = vi.fn();
    const router = createMemoryRouter([
      {
        path: '/',
        element: (
          <ErrorBoundary fallback={<div />} onError={onError}>
            <Suspense fallback={null}>
              <NoResourceGroupAlert />
            </Suspense>
          </ErrorBoundary>
        ),
      },
    ]);
    await act(async () => {
      render(
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} useTransitions={false} />
        </RelayEnvironmentProvider>,
      );
    });
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument();
    expect(onError).not.toHaveBeenCalled();
  });

  it('says there is none after a project switch that follows a failed request', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => new Error('no answer'));
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ...fakeResourceGroupResolvers(PROJECT_ONLY),
      }),
    );
    const projectAtom = atom({ name: 'default', id: 'p-1' });
    const store = createStore();
    mockedUseCurrentProjectValue.mockImplementation(() =>
      useAtomValue(projectAtom, { store }),
    );
    const router = createMemoryRouter([
      {
        path: '/',
        // The boundary around the alert is not reset by the project switch.
        element: (
          <ErrorBoundary fallback={<div />}>
            <Suspense fallback={null}>
              <NoResourceGroupAlert />
            </Suspense>
          </ErrorBoundary>
        ),
      },
    ]);
    await act(async () => {
      render(
        <RelayEnvironmentProvider environment={environment}>
          <RouterProvider router={router} useTransitions={false} />
        </RelayEnvironmentProvider>,
      );
    });
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument();

    await act(async () => {
      store.set(projectAtom, { name: 'other', id: 'p-2' });
    });
    expect(screen.getByText(ALERT_TEXT)).toBeInTheDocument();
  });

  it('asks nothing and renders nothing when no project is selected', async () => {
    mockedUseCurrentProjectValue.mockReturnValue({ name: null, id: null });
    const { queries } = await renderAt('/dashboard', {
      scope: 'project',
      menuKey: 'dashboard',
    });
    expect(queries).toHaveLength(0);
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument();
    mockedUseCurrentProjectValue.mockReturnValue({
      name: 'default',
      id: 'p-1',
    });
  });

  it.each([
    ['/admin/session', 'admin-session'],
    ['/admin/deployments', 'admin-deployments'],
    ['/admin/data', 'admin-data'],
    // Widened in FR-3414 — note `credential` lives at `/admin/users`.
    ['/admin/users', 'credential'],
    ['/admin/scheduler', 'scheduler'],
    ['/admin/maintenance', 'maintenance'],
    ['/admin/diagnostics', 'diagnostics'],
    ['/admin/branding', 'branding'],
    ['/admin/system-settings', 'system-settings'],
    // Widened in FR-3415 — both now have explicit in-page project selection.
    ['/admin/environment', 'environment'],
    ['/admin/reservoir', 'reservoir'],
    ['/admin/dashboard', 'admin-dashboard'],
  ])(
    'renders nothing on the project-agnostic route %s even without a resource group',
    async (path, menuKey) => {
      const { queries } = await renderAt(path, { scope: 'admin', menuKey });
      expect(_.isEmpty(queries)).toBe(true);
      expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument();
    },
  );

  it('still renders on the project admin dashboard, which is project-scoped', async () => {
    await renderAt('/project/default/admin/dashboard', {
      scope: 'projectAdmin',
      menuKey: 'admin-dashboard',
    });
    expect(screen.getByText(ALERT_TEXT)).toBeInTheDocument();
  });
});
