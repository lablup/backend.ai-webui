/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AgentEndpointBinding, AIAgent } from '../../../hooks/useAIAgent';
import AgentEditorModal from './AgentEditorModal';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message: { error: vi.fn() } }) },
}));

const aiAgent = vi.hoisted(() => ({
  binding: undefined as object | undefined,
  upsertEndpointBinding: vi.fn(),
}));

vi.mock('../../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({
    upsertAgent: vi.fn(),
    upsertEndpointBinding: aiAgent.upsertEndpointBinding,
    getEndpointBinding: () => aiAgent.binding,
  }),
}));

const A = 'https://a.example.com/v1';
const B = 'https://b.example.com/v1';
const DEPLOYMENT = '00000000-0000-4000-8000-000000000001';

const agent: AIAgent = {
  id: 'agent-1',
  name: 'Agent',
  systemPrompt: 'prompt',
  isCustom: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const renderEditor = (binding: AgentEndpointBinding) => {
  aiAgent.binding = binding;
  render(<AgentEditorModal open agent={agent} onRequestClose={() => {}} />);
};

const typeURL = (value: string) =>
  fireEvent.change(screen.getByLabelText('aiAgent.EndpointUrl'), {
    target: { value },
  });
const keyInput = () => screen.getByLabelText('aiAgent.ApiKey');
const typeKey = (value: string) =>
  fireEvent.change(keyInput(), { target: { value } });
const chooseConnection = async (name: string, shownField: string) => {
  fireEvent.click(screen.getByRole('radio', { name }));
  await screen.findByLabelText(shownField);
};
const chooseBackendAI = () =>
  chooseConnection('aiAgent.BackendAIEndpoint', 'aiAgent.EndpointId');
const chooseExternal = () =>
  chooseConnection('aiAgent.ExternalEndpoint', 'aiAgent.EndpointUrl');
const save = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'button.Save' }));
  await waitFor(() => expect(aiAgent.upsertEndpointBinding).toHaveBeenCalled());
  return aiAgent.upsertEndpointBinding.mock.calls[0][1];
};

describe('AgentEditorModal saved token', () => {
  const saved = { endpoint: A, endpoint_url: A, endpoint_token: 'saved-token' };

  beforeEach(() => {
    aiAgent.upsertEndpointBinding.mockClear();
  });

  it('is kept when the address is not changed', async () => {
    renderEditor(saved);

    expect((await save()).endpoint_token).toBe('saved-token');
  });

  it('is emptied when the address is edited', async () => {
    renderEditor(saved);

    typeURL(B);
    expect(keyInput()).toHaveValue('');

    expect(await save()).toEqual({ endpoint: B, endpoint_url: B });
  });

  it('leaves a token typed for the new address', async () => {
    renderEditor(saved);

    typeKey('token-of-b');
    typeURL(B);

    expect((await save()).endpoint_token).toBe('token-of-b');
  });

  it('is emptied after it was edited and put back', async () => {
    renderEditor(saved);

    typeKey('saved-tokenx');
    typeKey('saved-token');
    typeURL(B);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('comes back with its own address after switching the connection', async () => {
    renderEditor(saved);
    typeURL(B);

    await chooseBackendAI();
    await chooseExternal();

    expect(screen.getByLabelText('aiAgent.EndpointUrl')).toHaveValue(A);
    expect(await save()).toEqual(saved);
  });

  it('of a deployment does not follow an address typed for the agent', async () => {
    renderEditor({ endpoint_id: DEPLOYMENT, endpoint_token: 'saved-token' });

    await chooseExternal();
    typeURL(B);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('comes back when the address is put back', async () => {
    renderEditor(saved);

    typeURL(B);
    typeURL(A);

    expect(await save()).toEqual(saved);
  });

  it('stays emptied by the user when the address is put back', async () => {
    renderEditor(saved);

    typeKey('');
    typeURL(B);
    typeURL(A);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('typed again for the new address stays through a corrected address', async () => {
    renderEditor(saved);
    typeURL(B);

    typeKey('saved-token');
    typeURL(`${B}/openai`);

    expect((await save()).endpoint_token).toBe('saved-token');
  });

  it('is emptied when the input typed around it is taken back', async () => {
    renderEditor(saved);

    typeKey('saved-tokenx');
    typeURL(B);
    typeKey('saved-token');

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('is emptied for an edited address after switching the connection', async () => {
    renderEditor(saved);
    typeKey('other-token');
    await chooseBackendAI();
    await chooseExternal();

    typeURL(B);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('is emptied after it was cleared and entered again', async () => {
    renderEditor(saved);

    typeKey('');
    typeKey('saved-token');
    typeURL(B);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('entered for another address is the saved one back at its own', async () => {
    renderEditor(saved);
    typeURL(B);
    typeKey('saved-token');

    typeURL(A);
    typeURL(B);

    expect((await save()).endpoint_token).toBeUndefined();
  });

  it('leaves another typed token when the address is put back', async () => {
    renderEditor(saved);
    typeURL(B);
    typeKey('token-of-b');

    typeURL(A);

    expect((await save()).endpoint_token).toBe('token-of-b');
  });
});
