/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ChatCard from './ChatCard';
import type { ChatData } from './ChatModel';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// The `ai` package reads it at import time.
vi.hoisted(() => vi.stubGlobal('TransformStream', class {}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../hooks/useAIAgent', () => ({
  useAIAgent: () => ({ agents: [], getEndpointBinding: () => undefined }),
}));

vi.mock('../../hooks/reactQueryAlias', () => ({
  useTanQuery: () => ({ data: undefined, isLoading: false }),
}));

vi.mock('./ChatHeader', () => ({ default: () => null }));
vi.mock('./ChatMessages', () => ({ default: () => null }));
vi.mock('./ChatInput', () => ({
  default: ({ disabled }: { disabled?: boolean }) => (
    <button disabled={disabled}>send</button>
  ),
}));

const renderCard = (deploymentId?: string) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({ url: null }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ChatCard
          project={null}
          chat={{
            id: 'chat-1',
            label: '',
            sync: false,
            usingParameters: false,
            parameters: {} as ChatData['parameters'],
            messages: [],
            provider: { deploymentId },
          }}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('ChatCard without a base URL', () => {
  it('asks to select a deployment before one is selected', async () => {
    renderCard();

    expect(
      await screen.findByText('chatui.SelectDeploymentToStart'),
    ).toBeInTheDocument();
    expect(screen.queryByText('error.InvalidBaseURL')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'send' })).toBeDisabled();
  });

  it('keeps the invalid URL error for a selected deployment with no URL', async () => {
    renderCard('00000000-0000-4000-8000-000000000001');

    expect(await screen.findByText('error.InvalidBaseURL')).toBeInTheDocument();
  });
});
