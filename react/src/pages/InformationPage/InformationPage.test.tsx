/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import InformationPage from './InformationPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

const client = vi.hoisted(() => ({
  managerVersion: null as string | null,
  apiVersion: null as string | null,
  _config: { endpoint: 'https://manager.example' },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: () => client,
}));

describe('InformationPage', () => {
  it('hides the items the server gives no value for', () => {
    client.managerVersion = null;
    client.apiVersion = null;
    render(<InformationPage />);

    expect(screen.queryByText('information.Core')).not.toBeInTheDocument();
    expect(
      screen.queryByText('information.ManagerVersion'),
    ).not.toBeInTheDocument();
    expect(screen.getByText('information.Security')).toBeInTheDocument();
  });

  it('shows the versions the server gives', () => {
    client.managerVersion = '26.9.0';
    client.apiVersion = 'v9.0';
    render(<InformationPage />);

    expect(screen.getByText('information.Core')).toBeInTheDocument();
    expect(screen.getByText('information.ManagerVersion')).toBeInTheDocument();
    expect(screen.getByText('v9.0')).toBeInTheDocument();
  });
});
