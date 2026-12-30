/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebUIAssistantDeploymentChat from './WebUIAssistantDeploymentChat';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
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
});
