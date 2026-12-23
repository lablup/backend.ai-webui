/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebUIBreadcrumb from './WebUIBreadcrumb';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('WebUIBreadcrumb', () => {
  it('returns to the list it was opened from in a project with a non-ASCII name', async () => {
    const project = encodeURIComponent('연구팀');
    const listHref = `/project/${project}/deployments?tab=general`;
    const router = createMemoryRouter(
      [
        {
          path: '/project/:projectName/deployments',
          handle: { labelKey: 'webui.menu.Deployments' },
          children: [
            {
              path: ':deploymentId',
              handle: { labelKey: 'deployment.Deployment' },
              element: <WebUIBreadcrumb />,
            },
          ],
        },
      ],
      {
        initialEntries: [
          {
            pathname: `/project/${project}/deployments/abc`,
            state: { listHref },
          },
        ],
      },
    );
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('link', { name: 'webui.menu.Deployments' }),
    ).toHaveAttribute('href', listHref);
  });
});
