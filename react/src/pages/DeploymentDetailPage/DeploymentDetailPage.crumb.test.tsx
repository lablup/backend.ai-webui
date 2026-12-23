/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import WebUIBreadcrumb from '../../components/WebUIBreadcrumb';
import DeploymentDetailPage from './DeploymentDetailPage';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * A detail page opened by its address links back to the list tab of its kind,
 * in the three consoles. The router, the scope and the breadcrumb are real.
 */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    isManagerVersionCompatibleWith: () => false,
  }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'me@backend.ai' }, vi.fn()],
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'default' }),
}));
vi.mock('../../hooks/useWebUIMenuItems', () => ({
  getPathFromMenuKey: () => '/start',
  useWebUIMenuItems: () => ({ firstAvailableMenuItem: null }),
}));
vi.mock('./components/DeploymentBasicInfoCard', () => ({
  default: () => null,
}));
vi.mock('./components/DeploymentRevisionCard', () => ({ default: () => null }));
vi.mock('./components/DeploymentReplicasCard', () => ({ default: () => null }));
vi.mock('./components/DeploymentAutoScalingCard', () => ({
  default: () => null,
}));
vi.mock('./components/DeploymentAccessTokensCard', () => ({
  default: () => null,
}));
vi.mock('./components/ModelDeploymentSummary', () => ({
  default: () => null,
}));
vi.mock('./components/GeneralDeploymentSummary', () => ({
  default: () => null,
}));
vi.mock('./components/DeploymentLogButton', () => ({ default: () => null }));
vi.mock('../../components/DeploymentAddRevisionModal', () => ({
  default: () => null,
}));
vi.mock('../../components/DeploymentRevisionDetailDrawer', () => ({
  default: () => null,
}));

const renderDetail = (
  listPath: string,
  scope: 'project' | 'projectAdmin' | 'admin',
  url: string,
  managedBy: string | null,
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        name: 'my-deployment',
        state: 'READY',
        managedBy,
        projectId: 'project-id',
      }),
    }),
  );
  const router = createMemoryRouter(
    [
      {
        path: listPath,
        handle: { scope, labelKey: 'webui.menu.Deployments' },
        children: [
          {
            path: ':deploymentId',
            handle: { scope, labelKey: 'webui.menu.DeploymentDetail' },
            element: (
              <>
                <WebUIBreadcrumb />
                <Suspense fallback={null}>
                  <DeploymentDetailPage />
                </Suspense>
              </>
            ),
          },
        ],
      },
    ],
    { initialEntries: [url] },
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider router={router} />
    </RelayEnvironmentProvider>,
  );
  return router;
};

const listCrumb = () =>
  screen.getByRole('link', { name: 'webui.menu.Deployments' });

const project = 'a&b+c@d%e?f#g';
const encoded = encodeURIComponent(project);

describe.each([
  [
    'project',
    '/project/:projectName/deployments',
    `/project/${encoded}/deployments`,
    'tab',
  ],
  [
    'projectAdmin',
    '/project/:projectName/admin/deployments',
    `/project/${encoded}/admin/deployments`,
    'tab',
  ],
  ['admin', '/admin/deployments', '/admin/deployments', 'kind'],
] as const)(
  'breadcrumb of a directly opened deployment (%s console)',
  (scope, listPath, list, paramKey) => {
    it.each([
      ['MODEL_DEPLOYMENT', 'model'],
      [null, 'general'],
    ])('links to the list tab (managedBy %s)', async (managedBy, kind) => {
      const router = renderDetail(
        listPath,
        scope,
        `${list}/abc#revisions`,
        managedBy,
      );

      await waitFor(() =>
        expect(listCrumb()).toHaveAttribute(
          'href',
          `${list}?${paramKey}=${kind}`,
        ),
      );
      expect(router.state.location.hash).toBe('#revisions');
    });
  },
);
