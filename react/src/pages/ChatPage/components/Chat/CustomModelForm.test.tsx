/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import { CustomModelForm } from './CustomModelForm';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
let mockHasAgentsPage = true;
vi.mock('../../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [mockHasAgentsPage, vi.fn()],
}));
vi.mock('../../../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string, options?: { scope?: string }) =>
    options?.scope === 'project'
      ? `/project/default/${path}`
      : `/admin/${path}`,
}));
vi.mock('@react-hook/resize-observer', () => ({ default: () => {} }));
vi.mock('../../../../components/Chat/DeploymentTokenSelect', () => ({
  default: () => null,
}));

const renderForm = (isAgentKeyRejected: boolean) =>
  render(
    <MemoryRouter>
      <CustomModelForm
        deploymentUrl="https://agent.example"
        hasTokenField={false}
        isAgentKeyRejected={isAgentKeyRejected}
        loading={false}
      />
    </MemoryRouter>,
  );

describe('CustomModelForm', () => {
  beforeEach(() => {
    mockHasAgentsPage = true;
  });

  it('points to the agent settings when the agent endpoint rejects the key', () => {
    renderForm(true);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'chatui.customEndpoint.error.UnauthorizedHint',
    );
    expect(
      screen.getByRole('link', { name: 'webui.menu.AIAgents' }),
    ).toHaveAttribute('href', '/project/default/ai-agent');
  });

  it('shows no link while the agents page is turned off', () => {
    mockHasAgentsPage = false;
    renderForm(true);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('says that no model was found otherwise', () => {
    renderForm(false);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'chatui.CannotFindModel',
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
