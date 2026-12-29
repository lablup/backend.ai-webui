/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import CreationRefusalBanner from './CreationRefusalBanner';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('CreationRefusalBanner', () => {
  it('shows the code once for a REST failure that carries it', () => {
    render(
      <CreationRefusalBanner
        kind="deployment"
        error={{ message: 'no gadgets', error_code: 'gadget_create_forbidden' }}
      />,
    );

    expect(
      screen.getByText('no gadgets (gadget_create_forbidden)'),
    ).toBeInTheDocument();
  });

  it('words a refused deployment create as the missing permission', () => {
    render(
      <CreationRefusalBanner
        kind="deployment"
        error={{ error_code: 'deployment_create_forbidden' }}
      />,
    );

    expect(screen.getByText('forbidden.CreateDeployment')).toBeInTheDocument();
  });
});
