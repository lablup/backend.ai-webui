/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebUIAssistantDeploymentChatQuery } from '../../__generated__/WebUIAssistantDeploymentChatQuery.graphql';
import { getErrorCode } from '../../helper/forbiddenError';
import { ingressAccessOf } from '../../helper/ingressTokenFetch';
import WebUIAssistantChat from './WebUIAssistantChat';
import { deploymentBaseURL } from './webUIAssistantPrompt';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { BAIFlex } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * The chat of a saved deployment connection. The address and its ingress are
 * read from the deployment, not from what was saved.
 */
const WebUIAssistantDeploymentChat: React.FC<
  Omit<
    React.ComponentProps<typeof WebUIAssistantChat>,
    'baseURL' | 'apiKey' | 'ingressAccess'
  > & {
    deploymentId: string;
    /** A new value reads the deployment again. */
    fetchKey?: number;
  }
> = ({ deploymentId, fetchKey, ...chatProps }) => {
  'use memo';

  const { t } = useTranslation();
  const { deployment } = useLazyLoadQuery<WebUIAssistantDeploymentChatQuery>(
    graphql`
      query WebUIAssistantDeploymentChatQuery($id: UUID!) {
        deployment(id: $id) @catch {
          url
          ingressFrontends(limit: 100) {
            items {
              ingressId
              url
              ingressGatewayGroupPurpose
            }
          }
        }
      }
    `,
    { id: deploymentId },
    { fetchPolicy: 'network-only', fetchKey },
  );
  const value = deployment.ok ? deployment.value : null;
  // Relay drops `message` from a caught error; RelayEnvironment keeps a copy.
  const readError = deployment.ok
    ? undefined
    : (deployment.errors[0] as {
        message?: string;
        extensions?: { rawErrorMessage?: string };
      });
  const baseURL = value?.url ? deploymentBaseURL(value.url) : undefined;

  if (!baseURL) {
    return (
      <BAIFlex
        direction="column"
        align="center"
        justify="center"
        gap="sm"
        style={{ flex: '1 1 0%', padding: 'var(--spacing-3)' }}
      >
        <Banner
          status="warning"
          role="alert"
          title={
            deployment.ok
              ? t('webuiAssistant.NoEndpointURL')
              : (readError?.extensions?.rawErrorMessage ??
                readError?.message ??
                getErrorCode(readError) ??
                t('dialog.ErrorOccurred'))
          }
        />
        <Button
          variant="secondary"
          label={t('webuiAssistant.ChangeConnection')}
          onClick={chatProps.onChangeConnection}
        />
      </BAIFlex>
    );
  }

  return (
    <WebUIAssistantChat
      baseURL={baseURL}
      ingressAccess={ingressAccessOf(value?.url, value?.ingressFrontends.items)}
      {...chatProps}
    />
  );
};

export default WebUIAssistantDeploymentChat;
