/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { mainLayoutChildRoutes } from '../routes';
import {
  AdminRedirect,
  ProjectScopedRedirect,
  ProjectStartRedirect,
} from './legacyRedirects';
import { render, screen, waitFor } from '@testing-library/react';
import {
  Outlet,
  RouterProvider,
  createMemoryRouter,
  useLocation,
  type RouteObject,
} from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    // `WebUINavigate` only calls this to wait for the client.
    useSuspendedBackendaiClient: () => ({}),
  };
});

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useRouteScope')>()),
  useActiveProjectName: () => 'team-nlp',
}));

const LocationProbe = () => {
  const location = useLocation();
  return (
    <div data-testid="location">{`${location.pathname}${location.search}${location.hash}`}</div>
  );
};

const renderAt = (initialEntry: string) => {
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <LocationProbe />
            <Outlet />
          </>
        ),
        children: [
          {
            path: '/project/:projectName/start',
            element: <ProjectStartRedirect />,
          },
          {
            path: '/deployments/:deploymentId',
            element: (
              <ProjectScopedRedirect
                scope="project"
                featureKey="deployments"
                options={{ param: 'deploymentId' }}
              />
            ),
          },
          {
            path: '/admin-deployments/:deploymentId',
            element: (
              <AdminRedirect
                featureKey="deployments"
                options={{ param: 'deploymentId' }}
              />
            ),
          },
          { path: '*', element: null },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );
  return render(<RouterProvider router={router} useTransitions={false} />);
};

const importQuery = `?${new URLSearchParams({
  type: 'url',
  data: JSON.stringify({ url: 'https://github.com/a/b.ipynb' }),
})}`;

describe('the retired Start page redirects', () => {
  it('sends the project start URL to its dashboard with the import link', async () => {
    renderAt(`/project/team-nlp/start${importQuery}`);
    expect(await screen.findByTestId('location')).toHaveTextContent(
      `/project/team-nlp/dashboard${importQuery}`,
    );
  });

  it('keeps the legacy bare GitHub query', async () => {
    renderAt('/project/team-nlp/start?owner/repo/nb.ipynb');
    expect(await screen.findByTestId('location')).toHaveTextContent(
      '/project/team-nlp/dashboard?owner/repo/nb.ipynb',
    );
  });
});

describe('project-scoped legacy redirects', () => {
  it('keeps the section hash of a deployment deep link', async () => {
    renderAt('/deployments/dep-1#access-tokens');
    expect(await screen.findByTestId('location')).toHaveTextContent(
      '/project/team-nlp/deployments/dep-1#access-tokens',
    );
  });

  it('keeps the section hash through the admin redirect', async () => {
    renderAt('/admin-deployments/dep-1#revisions');
    expect(await screen.findByTestId('location')).toHaveTextContent(
      '/admin/deployments/dep-1#revisions',
    );
  });
});

describe('the old URLs of the ingress gateway group pages', () => {
  const oldRoute = mainLayoutChildRoutes
    .find((route) => route.path === 'admin')
    ?.children?.find((route) => route.path === 'ingress-groups');

  it.each([
    [
      '/admin/ingress-groups?current=2#list',
      '/admin/ingress-gateway-groups?current=2#list',
    ],
    [
      '/admin/ingress-groups/group-1?tab=allow&target=project',
      '/admin/ingress-gateway-groups/group-1?tab=allow&target=project',
    ],
  ])('sends %s to %s', async (from, to) => {
    const router = createMemoryRouter(
      [
        {
          element: (
            <>
              <LocationProbe />
              <Outlet />
            </>
          ),
          children: [
            { path: '/admin', children: [oldRoute as RouteObject] },
            { path: '*', element: null },
          ],
        },
      ],
      { initialEntries: [from] },
    );
    render(<RouterProvider router={router} />);

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent(to),
    );
  });
});
