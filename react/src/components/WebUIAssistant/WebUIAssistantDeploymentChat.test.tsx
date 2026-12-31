/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebUIAssistantDeploymentChat from './WebUIAssistantDeploymentChat';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const chatProps = vi.fn();
vi.mock('./WebUIAssistantChat', () => ({
  default: (props: object) => {
    chatProps(props);
    return <div>chat</div>;
  },
}));

const renderChat = (url: string | null) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        url,
        ingressFrontends: {
          items: [
            {
              ingressId: 'ing-1',
              url,
              ingressGatewayGroupPurpose: 'AUTHENTICATED',
              previousAddress: null,
            },
          ],
        },
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <WebUIAssistantDeploymentChat
          deploymentId="00000000-0000-4000-8000-000000000001"
          isVisible
          onChangeConnection={() => {}}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('WebUIAssistantDeploymentChat', () => {
  it('connects with the address and ingress read from the deployment, and no key', async () => {
    renderChat('https://app.example.com/');

    await screen.findByText('chat');

    expect(chatProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        baseURL: 'https://app.example.com/v1',
        ingressAccess: {
          ingressId: 'ing-1',
          origin: 'https://app.example.com',
        },
      }),
    );
    expect(chatProps.mock.lastCall?.[0]).not.toHaveProperty('apiKey');
  });

  it('says the deployment has no address', async () => {
    renderChat(null);

    expect(
      await screen.findByText('webuiAssistant.NoEndpointURL'),
    ).toBeInTheDocument();
  });

  it('reads the deployment again for a new fetch key', async () => {
    const environment = createMockEnvironment();
    const chat = (fetchKey: number) => (
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <WebUIAssistantDeploymentChat
            key={fetchKey}
            fetchKey={fetchKey}
            deploymentId="00000000-0000-4000-8000-000000000001"
            isVisible
            onChangeConnection={() => {}}
          />
        </Suspense>
      </RelayEnvironmentProvider>
    );
    const resolve = () =>
      act(() =>
        environment.mock.resolveMostRecentOperation((operation) =>
          MockPayloadGenerator.generate(operation, {
            Deployment: () => ({ url: null }),
          }),
        ),
      );
    const { rerender } = render(chat(0));
    resolve();
    await screen.findByText('webuiAssistant.NoEndpointURL');

    rerender(chat(1));

    expect(environment.mock.getAllOperations()).toHaveLength(1);
  });

  it("shows the server's message when the deployment cannot be read", async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: { deployment: null },
      errors: [
        {
          message: 'masked',
          path: ['deployment'],
          extensions: { rawErrorMessage: 'No read permission.' },
        },
      ],
    }));
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <WebUIAssistantDeploymentChat
            deploymentId="00000000-0000-4000-8000-000000000001"
            isVisible
            onChangeConnection={() => {}}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(await screen.findByText('No read permission.')).toBeInTheDocument();
  });
});
