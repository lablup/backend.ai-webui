/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import AIAgentPage from './AIAgentPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockNavigate = vi.fn();

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks', () => ({ useWebUINavigate: () => mockNavigate }));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => (path: string) => `/project/default/${path}`,
}));
vi.mock('../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({
    agents: [
      { id: 'bound', name: 'Bound agent', isCustom: true },
      { id: 'plain', name: 'Plain agent', isCustom: true },
    ],
    builtInAgents: [],
    getEndpointBinding: (id: string) =>
      id === 'bound'
        ? { endpoint: 'my-model', endpoint_id: 'deployment-1' }
        : undefined,
    deleteAgent: vi.fn(),
  }),
}));
vi.mock('./components/AgentEditorModal', () => ({ default: () => null }));

describe('AIAgentPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('opens the chat with the deployment bound to the agent', async () => {
    render(<AIAgentPage />);

    await userEvent.click(await screen.findByText('Bound agent'));

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: '/project/default/chat',
      search: 'agentId=bound&deploymentId=deployment-1',
    });
  });

  it('opens the chat with the agent only when no deployment is bound', async () => {
    render(<AIAgentPage />);

    await userEvent.click(await screen.findByText('Plain agent'));

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: '/project/default/chat',
      search: 'agentId=plain',
    });
  });
});
