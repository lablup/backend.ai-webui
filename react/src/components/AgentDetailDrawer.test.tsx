/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import AgentDetailDrawer from './AgentDetailDrawer';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));
vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({ utils: { elapsedTime: () => '' } }),
}));
vi.mock('./AutoUpdateFetchKeyButton', () => ({ default: () => null }));
vi.mock('./AgentNodeItems/AgentActionButtons', () => ({ default: () => null }));
vi.mock('./AgentNodeItems/AgentComputePlugins', () => ({
  default: () => null,
}));
vi.mock('./AgentNodeItems/AgentResources', () => ({
  default: () => 'agent resources',
}));
vi.mock('./AgentNodeItems/AgentStatusBadge', () => ({ default: () => null }));
// The usage sections have their own tests; here they print the scope they get.
const usage = vi.hoisted(() => ({ isSessionBroken: false }));
vi.mock('./ScopedNodeUsageTrend', () => ({
  default: ({ scope }: { scope: object }) => (
    <div data-testid="node-usage">{JSON.stringify(scope)}</div>
  ),
}));
vi.mock('./ScopedUsageTrend', () => ({
  default: ({ scope }: { scope: object }) => {
    if (usage.isSessionBroken) throw new Error('session metrics');
    return <div data-testid="session-usage">{JSON.stringify(scope)}</div>;
  },
}));

const AGENT_ID = '00000000-0000-0000-0000-0000000000c1';

const renderDrawer = () => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Agent: () => ({ entityId: AGENT_ID, name: 'agent-a', status: 'ALIVE' }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <AgentDetailDrawer open agentId={AGENT_ID} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('AgentDetailDrawer usage', () => {
  afterEach(() => {
    usage.isSessionBroken = false;
  });

  it('reads both usage sections over the agent', async () => {
    renderDrawer();

    const scope = JSON.stringify({ agentId: AGENT_ID });
    expect(await screen.findByTestId('node-usage')).toHaveTextContent(scope);
    expect(screen.getByTestId('session-usage')).toHaveTextContent(scope);
  });

  it('keeps the rest of the drawer when one section fails', async () => {
    usage.isSessionBroken = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderDrawer();

    expect(
      await screen.findByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('node-usage')).toBeInTheDocument();
    expect(screen.getByText('agent resources')).toBeInTheDocument();
  });
});
