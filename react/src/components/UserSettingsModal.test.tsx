/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import UserSettingsModalOpener from './UserSettingsModalOpener';
import { render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));
vi.mock('../hooks/useWebUIMenuItems', () => ({
  useWebUIMenuItems: () => ({ defaultMenuPath: '/start' }),
}));
// The rail only renders from `md` up.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({ md: true }),
}));
vi.mock('./WEBUIHelpButton', () => ({ default: () => null }));
vi.mock('./UserSettingsGeneralPane', () => ({
  default: () => <div data-testid="general-pane" />,
}));

const openLoginSessions = () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={['/session?settings=login-sessions']}>
        <UserSettingsModalOpener />
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  const requested = () =>
    environment.mock
      .getAllOperations()
      .map((operation) => operation.request.node.params.name);
  return { requested };
};

describe('UserSettingsModal login sessions', () => {
  afterEach(() => sessionStorage.clear());

  it('is not offered in an act-as tab, where its address shows General', async () => {
    sessionStorage.setItem(
      'backendaiwebui.actAs',
      JSON.stringify({ userId: 'u', email: 'u@example.com', name: 'U' }),
    );

    const { requested } = openLoginSessions();

    expect(await screen.findByTestId('general-pane')).toBeInTheDocument();
    expect(screen.queryByText('userSettings.LoginSessions')).toBeNull();
    expect(screen.getByText('userSettings.LoginHistory')).toBeInTheDocument();
    expect(requested()).toEqual([]);
  });

  it('is offered in a normal tab', async () => {
    const { requested } = openLoginSessions();

    expect(
      await screen.findByText('userSettings.LoginSessions'),
    ).toBeInTheDocument();
    await vi.waitFor(() => expect(requested()).toEqual(['LoginSessionQuery']));
    expect(screen.queryByTestId('general-pane')).toBeNull();
  });
});
