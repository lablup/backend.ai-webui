/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { WebUIAssistantConnectModalDeploymentQuery } from '../../__generated__/WebUIAssistantConnectModalDeploymentQuery.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import {
  createIngressFetch,
  ingressAccessOf,
  type IngressAccess,
} from '../../helper/ingressTokenFetch';
import { useWebUINavigate } from '../../hooks';
import { useMyAppConfig } from '../../hooks/useAppConfig';
import { useProjectPath } from '../../hooks/useRouteScope';
import MyDeploymentSelect from '../Chat/MyDeploymentSelect';
import {
  setCustomEndpointApiKey,
  useCustomEndpointApiKey,
} from '../Chat/customEndpointKeyStore';
import { fetchOpenAIModels } from '../Chat/openAIModels';
import WebUIAssistantEndpointForm, {
  type WebUIAssistantEndpointFormHandle,
} from './WebUIAssistantEndpointForm';
import { setCustomConnectionThisLoad } from './customConnectionThisLoad';
import {
  WEBUI_ASSISTANT_CONFIG_KEY,
  WEBUI_ASSISTANT_KEY_ID,
  deploymentBaseURL,
  isAuthRejected,
  type WebUIAssistantConnection,
} from './webUIAssistantPrompt';
import { Banner } from '@lablup/ui-common/Banner';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIModal,
  BAISegmentedControl,
  BAISegmentedControlItem,
  useErrorMessageResolver,
  type BAIModalProps,
} from 'backend.ai-ui';
import { InfoIcon } from 'lucide-react';
import {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useRelayEnvironment } from 'react-relay';

export interface WebUIAssistantConnectModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel' | 'children'
> {
  onRequestClose: () => void;
  /** A connection was saved, also one equal to the last. */
  onConnected?: () => void;
}

/**
 * Connects the assistant to an OpenAI-compatible endpoint: a deployment, or a
 * URL and key typed in. The choice is saved in the user's own `userConfig`.
 */
const WebUIAssistantConnectModal: React.FC<WebUIAssistantConnectModalProps> = ({
  onRequestClose,
  onConnected,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const [saved, setSaved] = useMyAppConfig<WebUIAssistantConnection>(
    'userConfig',
    WEBUI_ASSISTANT_CONFIG_KEY,
  );
  const [isCustom, setIsCustom] = useState(
    !!saved?.baseURL && !saved.deploymentId,
  );
  const [deploymentId, setDeploymentId] = useState(saved?.deploymentId);
  // `undefined` until the selected deployment is read.
  const [endpoint, setEndpoint] = useState<DeploymentAddress>();
  const relayEnvironment = useRelayEnvironment();
  const [failure, setFailure] = useState<string>();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDeploymentPending, startDeploymentTransition] = useTransition();
  // A probe still running when the user cancels must not save the abandoned connection.
  const isClosedRef = useRef(false);
  const close = () => {
    isClosedRef.current = true;
    onRequestClose();
  };
  const savedCustomURL =
    saved && !saved.deploymentId ? saved.baseURL : undefined;
  const savedApiKey = useCustomEndpointApiKey(
    WEBUI_ASSISTANT_KEY_ID,
    savedCustomURL ?? '',
  );

  // Only the endpoint is saved; the key stays in memory, as on the chat page.
  const save = async ({
    apiKey,
    ...connection
  }: WebUIAssistantConnection & { apiKey?: string }) => {
    await setSaved({ ...connection, hasApiKey: !!apiKey });
    setCustomEndpointApiKey(WEBUI_ASSISTANT_KEY_ID, apiKey, connection.baseURL);
    message.success(t('webuiAssistant.Connected'));
    onConnected?.();
    onRequestClose();
  };

  const deploymentURL =
    !isCustom && endpoint?.url ? deploymentBaseURL(endpoint.url) : undefined;
  const isDeploymentLoading =
    !isCustom && !!deploymentId && (isDeploymentPending || !endpoint);

  const endpointFormRef = useRef<WebUIAssistantEndpointFormHandle>(null);
  const connectCustom = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      await endpointFormRef.current?.submit();
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setIsConnecting(false);
    }
  };

  const connectDeployment = async () => {
    const baseURL = deploymentURL;
    if (!deploymentId || !baseURL || isConnecting) return;
    setFailure(undefined);
    setIsConnecting(true);
    try {
      const probe = await fetchOpenAIModels(
        baseURL,
        undefined,
        createIngressFetch(relayEnvironment, endpoint?.access, {
          forbidden: t('chatui.NoAppPermission'),
          actingAs: t('chatui.NoTokenWhileActingAs'),
        }),
      );
      if (isClosedRef.current) return;
      if (probe.error || probe.data.length === 0) {
        setFailure(
          isAuthRejected(probe.error)
            ? t(
                endpoint?.access
                  ? 'chatui.UnauthorizedByApp'
                  : 'webuiAssistant.ConnectionRejected',
              )
            : t('webuiAssistant.EndpointUnreachable', { url: baseURL }),
        );
        return;
      }
      await save({ baseURL, deploymentId });
    } catch (error) {
      // A token that was not issued says why in its message.
      setFailure(getErrorMessage(error));
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <BAIModal
      title={t('webuiAssistant.ConnectTitle')}
      width={520}
      okText={t('webuiAssistant.Connect')}
      okButtonProps={{
        disabled:
          !isCustom && (!deploymentId || !endpoint?.url || isDeploymentLoading),
        loading: isConnecting,
      }}
      onOk={() => {
        void (isCustom ? connectCustom() : connectDeployment());
      }}
      onCancel={close}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <Text>{t('webuiAssistant.ConnectDescription')}</Text>
        <BAISegmentedControl
          value={isCustom ? 'custom' : 'deployment'}
          onChange={(value) => {
            setIsCustom(value === 'custom');
            setFailure(undefined);
          }}
          layout="fill"
          aria-label={t('webuiAssistant.Endpoint')}
        >
          <BAISegmentedControlItem
            value="deployment"
            label={t('webuiAssistant.Deployment')}
          />
          <BAISegmentedControlItem
            value="custom"
            label={t('webuiAssistant.CustomEndpoint')}
          />
        </BAISegmentedControl>
        {!isCustom && (
          <Form layout="vertical">
            <Form.Item label={t('webuiAssistant.Deployment')} required>
              <BAIFlex gap="xs" align="center">
                <BAIFlex direction="column" align="stretch" style={{ flex: 1 }}>
                  <MyDeploymentSelect
                    project={null}
                    value={deploymentId}
                    isLoading={isDeploymentLoading}
                    onChange={(id) => {
                      // The same deployment's endpoint does not change, so it would never be reported again.
                      if (id === deploymentId) return;
                      // A transition keeps the modal on screen while the select's value query loads.
                      startDeploymentTransition(() => {
                        setDeploymentId(id);
                        setEndpoint(undefined);
                        setFailure(undefined);
                      });
                    }}
                  />
                </BAIFlex>
                {deploymentId && (
                  <ButtonGroup label={t('webuiAssistant.ViewModelInfo')}>
                    <IconButton
                      icon={<InfoIcon />}
                      label={t('webuiAssistant.ViewModelInfo')}
                      tooltip={t('webuiAssistant.ViewModelInfo')}
                      onClick={() =>
                        webuiNavigate(
                          buildProjectPath(`deployments/${deploymentId}`),
                        )
                      }
                    />
                  </ButtonGroup>
                )}
              </BAIFlex>
            </Form.Item>
            {deploymentId && (
              <Suspense fallback={null}>
                <DeploymentEndpoint
                  deploymentId={deploymentId}
                  onResolved={setEndpoint}
                />
              </Suspense>
            )}
          </Form>
        )}
        {!isCustom && failure && (
          <Banner status="error" role="alert" title={failure} />
        )}
        {isCustom && (
          <WebUIAssistantEndpointForm
            ref={endpointFormRef}
            baseURL={savedCustomURL}
            apiKey={savedApiKey}
            onSubmit={async (values) => {
              setCustomConnectionThisLoad(values.baseURL);
              try {
                await save({ baseURL: values.baseURL, apiKey: values.apiKey });
              } catch (error) {
                setCustomConnectionThisLoad(undefined);
                throw error;
              }
            }}
          />
        )}
      </BAIFlex>
    </BAIModal>
  );
};

interface DeploymentAddress {
  url: string | null;
  access?: IngressAccess;
}

/** Reads the deployment's address; a deployment without one cannot be connected yet. */
const DeploymentEndpoint: React.FC<{
  deploymentId: string;
  onResolved: (address: DeploymentAddress) => void;
}> = ({ deploymentId, onResolved }) => {
  'use memo';

  const { t } = useTranslation();
  const { deployment } =
    useLazyLoadQuery<WebUIAssistantConnectModalDeploymentQuery>(
      graphql`
        query WebUIAssistantConnectModalDeploymentQuery($id: UUID!) {
          deployment(id: $id) @catch {
            url
            ingressFrontends(limit: 100) {
              items {
                ingressId
                url
                ingressGatewayGroupPurpose
                previousAddress {
                  ingressGatewayGroupPurpose
                }
              }
            }
          }
        }
      `,
      { id: deploymentId },
      { fetchPolicy: 'network-only' },
    );
  const value = deployment.ok ? deployment.value : null;
  const url = value?.url ?? null;
  const access = ingressAccessOf(url, value?.ingressFrontends.items);
  const report = useEffectEvent(() => onResolved({ url, access }));
  useEffect(() => {
    report();
  }, [url, access?.ingressId]);
  return url ? null : (
    <Banner status="warning" title={t('webuiAssistant.NoEndpointURL')} />
  );
};

export default WebUIAssistantConnectModal;
