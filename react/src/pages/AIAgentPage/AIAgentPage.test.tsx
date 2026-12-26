/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import type { AgentEndpointBinding } from '../../hooks/useAIAgent';
import AIAgentPage from './AIAgentPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockNavigate = vi.fn();
const deploymentId = '0b6f1c52-7a34-4e0a-9f0e-3c1d2b4a5e6f';
const mockBindings: Record<string, AgentEndpointBinding> = {
  bound: { endpoint: 'my-model', endpoint_id: ` ${deploymentId} ` },
  mistyped: { endpoint: 'my-model', endpoint_id: '내 모델' },
};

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
      { id: 'mistyped', name: 'Mistyped agent', isCustom: true },
      { id: 'plain', name: 'Plain agent', isCustom: true },
    ],
    builtInAgents: [],
    getEndpointBinding: (id: string) => mockBindings[id],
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
      search: `agentId=bound&deploymentId=${deploymentId}`,
    });
  });

  it.each([
    ['no deployment is bound', 'Plain agent', 'plain'],
    ['the bound value is not a deployment ID', 'Mistyped agent', 'mistyped'],
  ])('opens the chat with the agent only when %s', async (_, name, id) => {
    render(<AIAgentPage />);

    await userEvent.click(await screen.findByText(name));

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: '/project/default/chat',
      search: `agentId=${id}`,
    });
  });
});
