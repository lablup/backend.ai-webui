/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ReservoirFeatureGate from './ReservoirFeatureGate';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

const config = vi.hoisted(() => ({ enableReservoir: false }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../hooks/useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => config,
}));

const renderAt = (path: string) => {
  const router = createMemoryRouter(
    [
      {
        path: '/admin/reservoir',
        element: <ReservoirFeatureGate />,
        children: [
          { index: true, element: <div>artifact list</div> },
          { path: ':artifactId', element: <div>artifact detail</div> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} useTransitions={false} />);
};

describe('ReservoirFeatureGate', () => {
  it.each(['/admin/reservoir', '/admin/reservoir/some-artifact'])(
    'says %s is unavailable when the reservoir is off',
    (path) => {
      config.enableReservoir = false;
      renderAt(path);

      expect(
        screen.getByText('general.UnavailableOnServer'),
      ).toBeInTheDocument();
      expect(screen.queryByText(/artifact (list|detail)/)).toBeNull();
    },
  );

  it('renders the page when the reservoir is on', () => {
    config.enableReservoir = true;
    renderAt('/admin/reservoir');

    expect(screen.getByText('artifact list')).toBeInTheDocument();
  });
});
