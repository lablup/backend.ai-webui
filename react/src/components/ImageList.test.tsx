/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import ImageList from './ImageList';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop (ADR-0001, FR-3415).
 *
 * The image list is scoped by a `ScopeField` argument. With no project it
 * scopes to the whole DOMAIN — the list always loads, there is no "pick a
 * project first" empty state — and a chosen project narrows it. The scope must
 * come from the props the Environments page passes, never from the ambient
 * current project.
 *
 * The project selector lives HERE rather than in the page's card header: it
 * filters what this list shows, which makes it a content-scoped control
 * (`.claude/rules/use-bai-card.md`). The list still never decides the project
 * itself — the value arrives by prop and every change (including clearing the
 * filter) is reported upward.
 *
 * External behavior only: props in → query variables and callbacks out.
 */

/** The superadmin-only row actions read this; flipped per test. */
let mockIsSuperadmin = true;
const mockMessageSuccess = vi.fn();
const mockMessageError = vi.fn();

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      // `name` is interpolated so the rescan toast can be asserted to carry
      // the canonical; every other key stays bare.
      t: (key: string, options?: Record<string, any>) =>
        options && 'name' in options ? `${key}:${options.name}` : key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useBackendAIImageMetaData: () => [
      null,
      { tagAlias: (value: string) => value },
    ],
    useSuspendedBackendaiClient: () => ({
      _config: { domainName: 'default' },
      get is_superadmin() {
        return mockIsSuperadmin;
      },
    }),
  };
});

vi.mock('../hooks/usePainKiller', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/usePainKiller')>();
  return {
    ...originalModule,
    usePainKiller: () => ({ relieve: (title: string) => title }),
  };
});

vi.mock('../app-shim', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: {
          success: mockMessageSuccess,
          error: mockMessageError,
          info: vi.fn(),
          warning: vi.fn(),
          loading: vi.fn(),
          open: vi.fn(),
          destroy: vi.fn(),
        },
        modal: { confirm: vi.fn() },
      }),
    },
  };
});

// Decoy ambient project: if any ambient read survived, the scope below would
// carry `ambient-project-id`.
vi.mock('../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
    useCurrentScope: () => ({
      domainId: 'domain-1',
      projectId: 'ambient-project-id',
      userId: 'user-1',
      domain: { domainIds: ['domain-1'] },
    }),
  };
});

// Modal children of the list are out of scope here (they have their own
// contract tests) and pull in the BAI client provider, so they are stubbed.
vi.mock('./ManageImageResourceLimitModal', () => ({ default: () => null }));
vi.mock('./ManageAppsModal', () => ({ default: () => null }));
vi.mock('./ImageInstallModal', () => ({ default: () => null }));
vi.mock('./ImportImageModal', () => ({ default: () => null }));
vi.mock('./TableColumnsSettingModal', () => ({ default: () => null }));

// The selector is reduced to two buttons driving the same `onSelectProject`
// surface the real component uses: picking a project, and CLEARING the filter.
// antd reports a cleared single select as `onChange(undefined, undefined)`, so
// the real `ProjectSelect` forwards `undefined` — reproduced faithfully here.
vi.mock('./ProjectSelectForAdminPage', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement(
        'div',
        null,
        React.createElement(
          'button',
          {
            'data-testid': 'mock-project-select',
            'data-value': props.value ?? '',
            'data-allow-clear': String(!!props.allowClear),
            'data-placeholder': props.placeholder ?? '',
            type: 'button',
            onClick: () =>
              props.onSelectProject?.({
                label: 'project-two',
                value: 'p2',
                projectId: 'p2',
                projectName: 'project-two',
                projectResourcePolicy: null,
              }),
          },
          'select-project',
        ),
        React.createElement(
          'button',
          {
            'data-testid': 'mock-project-clear',
            type: 'button',
            onClick: () => props.onSelectProject?.(undefined),
          },
          'clear-project',
        ),
      ),
  };
});

const renderList = (
  project: { id: string; name: string } | null,
  onChangeProject = vi.fn(),
  { resolveQuery = false }: { resolveQuery?: boolean } = {},
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  if (resolveQuery) {
    // The namespaces query and the images query run one after the other.
    Array.from({ length: 4 }).forEach(() => {
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation),
      );
    });
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams="">
        <>
          <Suspense fallback={null}>
            <ImageList project={project} onChangeProject={onChangeProject} />
          </Suspense>
        </>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  return { environment, onChangeProject };
};

const isScanMutation = (operation: OperationDescriptor) =>
  operation.request.node.params.name === 'useScanImageMutation';

const namespacePayload = (operation: OperationDescriptor) =>
  MockPayloadGenerator.generate(operation, {
    ContainerRegistryNamespacePage: () => ({
      items: [{ entityId: 'ns-1' }],
      totalCount: 1,
    }),
  });

describe('ImageList scope contract', () => {
  beforeEach(() => {
    mockIsSuperadmin = true;
    mockMessageSuccess.mockReset();
    mockMessageError.mockReset();
  });

  it('reads the namespaces of exactly the project it was given', async () => {
    const { environment } = renderList({
      id: 'chosen-project-id',
      name: 'chosen-project-name',
    });

    await waitFor(() => {
      expect(environment.mock.getAllOperations().length).toBeGreaterThan(0);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe('ImageListNamespacesQuery');
    expect(operation.request.variables.scope).toEqual({
      projectIds: ['chosen-project-id'],
    });
    expect(operation.request.variables.skip).toBe(false);
  });

  it('reads every image through the admin list when a superadmin picks no project', async () => {
    const { environment } = renderList(null);

    await waitFor(() => {
      expect(
        environment.mock
          .getAllOperations()
          .some((op) => op.request.node.params.name === 'ImageListQuery'),
      ).toBe(true);
    });
    const names = environment.mock
      .getAllOperations()
      .map((op) => op.request.node.params.name);
    const namespaces = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === 'ImageListNamespacesQuery');
    // The namespaces are not needed: the admin list reads every image.
    if (namespaces) {
      expect(namespaces.request.variables.skip).toBe(true);
    }
    expect(names).toContain('ImageListQuery');
    const listOperation = environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === 'ImageListQuery');
    expect(listOperation?.request.variables.useAdmin).toBe(true);
    expect(listOperation?.request.variables.useScoped).toBe(false);
  });

  it('scopes a non-superadmin to the namespaces of the domain', async () => {
    mockIsSuperadmin = false;
    const { environment } = renderList(null);

    await waitFor(() => {
      expect(environment.mock.getAllOperations().length).toBeGreaterThan(0);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables.scope).toEqual({
      domainIds: ['domain-1'],
    });
    expect(operation.request.variables.skip).toBe(false);
  });

  it('reads the images of the namespaces the scope lists', async () => {
    mockIsSuperadmin = false;
    const { environment } = renderList(null);

    await waitFor(() => {
      expect(environment.mock.getAllOperations().length).toBeGreaterThan(0);
    });
    environment.mock.resolve(
      environment.mock.getMostRecentOperation(),
      namespacePayload(environment.mock.getMostRecentOperation()),
    );
    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('ImageListQuery');
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables.useScoped).toBe(true);
    expect(operation.request.variables.useAdmin).toBe(false);
    expect(operation.request.variables.namespaceIds).toEqual(['ns-1']);
  });

  it('renders the list, not an empty state, with no project selected', async () => {
    renderList(null, vi.fn(), { resolveQuery: true });

    expect(await screen.findByTestId('mock-project-select')).toHaveAttribute(
      'data-value',
      '',
    );
    expect(screen.getByText('environment.InstallImage')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    });
  });

  it('reports a newly picked project upward instead of scoping itself', async () => {
    const user = userEvent.setup();
    const { onChangeProject } = renderList(
      { id: 'chosen-project-id', name: 'chosen-project-name' },
      vi.fn(),
      { resolveQuery: true },
    );

    await user.click(await screen.findByTestId('mock-project-select'));

    expect(onChangeProject).toHaveBeenCalledWith({
      id: 'p2',
      name: 'project-two',
    });
  });

  it('reports a cleared filter upward as null', async () => {
    const user = userEvent.setup();
    const { onChangeProject } = renderList(
      { id: 'chosen-project-id', name: 'chosen-project-name' },
      vi.fn(),
      { resolveQuery: true },
    );

    await user.click(await screen.findByTestId('mock-project-clear'));

    expect(onChangeProject).toHaveBeenCalledWith(null);
  });
});

describe('ImageList rescan row action', () => {
  const renderOneImage = () => {
    const environment: RelayMockEnvironment = createMockEnvironment();
    // Returning null leaves the scan mutation pending for the test to settle.
    Array.from({ length: 4 }).forEach(() => {
      environment.mock.queueOperationResolver((operation) => {
        if (isScanMutation(operation)) return null;
        return MockPayloadGenerator.generate(operation, {
          ImagePage: () => ({
            totalCount: 1,
            items: [
              {
                entityId: 'img-1',
                name: 'cr.backend.ai/stable/python:3.9',
                state: 'READY',
                labels: [],
              },
            ],
          }),
        });
      });
    });
    render(
      <RelayEnvironmentProvider environment={environment}>
        <NuqsTestingAdapter searchParams="">
          <Suspense fallback={null}>
            <ImageList project={null} onChangeProject={vi.fn()} />
          </Suspense>
        </NuqsTestingAdapter>
      </RelayEnvironmentProvider>,
    );
    return { environment };
  };

  beforeEach(() => {
    mockIsSuperadmin = true;
  });

  it('sends the image entity id to the scan mutation', async () => {
    const user = userEvent.setup();
    const { environment } = renderOneImage();

    await user.click(
      await screen.findByRole('button', { name: 'environment.RescanImage' }),
    );

    await waitFor(() => {
      expect(
        environment.mock.getAllOperations().find(isScanMutation),
      ).toBeDefined();
    });
    const operation = environment.mock
      .getAllOperations()
      .find(isScanMutation) as OperationDescriptor;
    expect(operation.request.variables).toEqual({ id: 'img-1' });
  });

  it('hides the action from a non-superadmin', async () => {
    mockIsSuperadmin = false;
    renderOneImage();

    await waitFor(() => {
      expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    });
    expect(
      screen.queryByRole('button', { name: 'environment.RescanImage' }),
    ).not.toBeInTheDocument();
  });
});
