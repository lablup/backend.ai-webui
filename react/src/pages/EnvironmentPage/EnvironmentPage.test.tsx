/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import EnvironmentPage from './EnvironmentPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as _ from 'lodash-es';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';

/**
 * Contract tests for the Environments page's explicit project selection
 * (ADR-0001, FR-3415).
 *
 * The header project selector is not mounted on `/admin/environment` any
 * more, so the page owns the project decision: an explicit, URL-persisted,
 * OPTIONAL filter with NO default, handed to the ONE tab whose content it
 * narrows. With nothing picked the list is domain-wide — an absent param means
 * "all projects of the domain", not "nothing to show". Nothing reads the
 * ambient current project.
 *
 * The selector itself is rendered by `ImageList` (it filters what that list
 * shows, so it is a content-scoped control that belongs in the list's own
 * filter row, not in the card header). This page therefore owns the URL state
 * and the resolution, not the widget.
 *
 * External behavior only: URL in → which project the page hands to each child.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

// Decoy ambient project: the page must never seed its selection from it.
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
  };
});

vi.mock('../../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      is_superadmin: true,
      _config: { domainName: 'default' },
    }),
  };
});

vi.mock('../../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({
    groups: [
      { id: 'p1', name: 'project-one' },
      { id: 'p2', name: 'project-two' },
    ],
    accessibleProjects: [],
  }),
}));

// Probe for the project the image list receives, plus the callbacks it uses to
// report a new choice — or a cleared filter — back to the page.
vi.mock('../../components/ImageList', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<object>()),
    default: (props: any) =>
      React.createElement(
        'div',
        null,
        React.createElement(
          'button',
          {
            'data-testid': 'mock-image-list',
            'data-project-id': props.project?.id ?? '',
            'data-project-name': props.project?.name ?? '',
            type: 'button',
            onClick: () =>
              props.onChangeProject?.({ id: 'p2', name: 'project-two' }),
          },
          'image-list',
        ),
        React.createElement(
          'button',
          {
            'data-testid': 'mock-image-list-clear',
            type: 'button',
            onClick: () => props.onChangeProject?.(null),
          },
          'clear-project',
        ),
      ),
  };
});
vi.mock('./components/ResourcePresetList', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<object>()),
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-resource-preset-list',
        // A preset has no project dimension at all; the page must not hand one
        // down, not even `null`.
        'data-has-project-prop': String('project' in props),
      }),
  };
});
vi.mock('./components/ContainerRegistryList', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<object>()),
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-registry-list' }),
  };
});

const renderPage = (search: string) => {
  const onUrlUpdate = vi.fn();
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={[`/admin/environment${search}`]}>
        <NuqsTestingAdapter
          searchParams={search}
          onUrlUpdate={onUrlUpdate}
          hasMemory
        >
          <EnvironmentPage />
        </NuqsTestingAdapter>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  const requestsOf = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name)
      .map((operation) => operation.request.variables);
  return { onUrlUpdate, requestsOf };
};

describe('EnvironmentPage explicit project selection (ADR-0001, FR-3415)', () => {
  it('starts unfiltered — it never seeds the scope from the ambient project', async () => {
    renderPage('');

    const imageList = await screen.findByTestId('mock-image-list');
    expect(imageList).toHaveAttribute('data-project-id', '');
    expect(imageList).not.toHaveAttribute(
      'data-project-id',
      'ambient-project-id',
    );
  });

  it('narrows the image list to the project named in the URL', async () => {
    renderPage('?project=p1');

    const imageList = await screen.findByTestId('mock-image-list');
    expect(imageList).toHaveAttribute('data-project-id', 'p1');
    expect(imageList).toHaveAttribute('data-project-name', 'project-one');
  });

  it('treats an unresolvable project id as unfiltered instead of scoping to it', async () => {
    renderPage('?project=deleted-project-id');

    expect(await screen.findByTestId('mock-image-list')).toHaveAttribute(
      'data-project-id',
      '',
    );
  });

  it('persists the project chosen inside the list in the URL so it survives reload and is shareable', async () => {
    const user = userEvent.setup();
    const { onUrlUpdate } = renderPage('');

    await user.click(await screen.findByTestId('mock-image-list'));

    expect(onUrlUpdate).toHaveBeenCalled();
    const lastCall = onUrlUpdate.mock.calls.at(-1)?.[0];
    expect(lastCall.queryString).toContain('project=p2');
  });

  it('drops the project param when the filter is cleared, returning the list to the domain-wide view', async () => {
    const user = userEvent.setup();
    const { onUrlUpdate } = renderPage('?project=p1');

    expect(await screen.findByTestId('mock-image-list')).toHaveAttribute(
      'data-project-id',
      'p1',
    );

    await user.click(screen.getByTestId('mock-image-list-clear'));

    expect(onUrlUpdate).toHaveBeenCalled();
    const lastCall = onUrlUpdate.mock.calls.at(-1)?.[0];
    expect(lastCall.queryString).not.toContain('project=');
  });

  it('hands no project to the resource-preset tab — presets are project-independent', async () => {
    renderPage('?tab=preset&project=p1');

    expect(
      await screen.findByTestId('mock-resource-preset-list'),
    ).toHaveAttribute('data-has-project-prop', 'false');
  });

  it('renders the domain-wide registries tab without any project affordance', async () => {
    renderPage('?tab=registry&project=p1');

    expect(await screen.findByTestId('mock-registry-list')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-image-list')).not.toBeInTheDocument();
  });
});

describe('EnvironmentPage tab queries', () => {
  it('scopes the image query to the domain, or to the project in the URL', () => {
    expect(renderPage('').requestsOf('ImageListQuery')).toEqual([
      expect.objectContaining({ scopeId: 'domain:default' }),
    ]);
    expect(renderPage('?project=p1').requestsOf('ImageListQuery')).toEqual([
      expect.objectContaining({ scopeId: 'project:p1' }),
    ]);
  });

  it('reloads the images for the domain when the project filter is cleared', async () => {
    const user = userEvent.setup();
    const { requestsOf } = renderPage('?project=p1');

    await user.click(await screen.findByTestId('mock-image-list-clear'));

    expect(_.last(requestsOf('ImageListQuery'))).toMatchObject({
      scopeId: 'domain:default',
    });
  });

  it("starts only the clicked tab's query, and restores the URL state of the tab it returns to", async () => {
    const user = userEvent.setup();
    const filter = 'name ilike "%python%"';
    const { requestsOf } = renderPage(
      `?${new URLSearchParams({ filter, order: '-name', current: '3' })}`,
    );
    expect(requestsOf('ImageListQuery')).toHaveLength(1);
    expect(requestsOf('ResourcePresetListQuery')).toHaveLength(0);

    await user.click(
      screen.getByRole('button', { name: 'environment.ResourcePresets' }),
    );
    expect(requestsOf('ResourcePresetListQuery')).toEqual([
      { filter: null, order: null },
    ]);

    await user.click(
      screen.getByRole('button', { name: 'environment.Images' }),
    );
    expect(_.last(requestsOf('ImageListQuery'))).toMatchObject({
      filter,
      order: '-name',
      offset: 40,
      first: 20,
    });
  });

  it('loads the registries with the filter, order and page of the URL', () => {
    const filter = { registryName: { contains: 'cr' } };
    const { requestsOf } = renderPage(
      `?${new URLSearchParams({
        tab: 'registry',
        filter: JSON.stringify(filter),
        order: '-registryName',
        current: '2',
        pageSize: '10',
      })}`,
    );

    expect(requestsOf('ContainerRegistryListQuery')).toEqual([
      expect.objectContaining({
        filter,
        orderBy: [{ field: 'REGISTRY_NAME', direction: 'DESC' }],
        limit: 10,
        offset: 10,
      }),
    ]);
  });
});
