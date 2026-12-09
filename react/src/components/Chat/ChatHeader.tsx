/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ChatHeader_Deployment$key } from '../../__generated__/ChatHeader_Deployment.graphql';
import { useWebUINavigate } from '../../hooks';
import { AIAgent, useAIAgent } from '../../hooks/useAIAgent';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useProjectPath } from '../../hooks/useRouteScope';
import type { ProjectContextOrNull } from '../../types/projectContext';
import AIAgentSelect from './AIAgentSelect';
import {
  getCustomEndpointHost,
  type ChatModel,
  type ChatParameters,
} from './ChatModel';
import ChatParametersButton from './ChatParametersButton';
import type {
  DeploymentListSelectProps,
  DeploymentSelectProps,
} from './DeploymentSelect';
import ModelSelect from './ModelSelect';
import MyDeploymentSelect from './MyDeploymentSelect';
import ScopedDeploymentSelect, {
  type DeploymentSearchScope,
} from './ScopedDeploymentSelect';
import { Button } from '@lablup/ui-common/Button';
import {
  DropdownMenu,
  type DropdownMenuOption,
} from '@lablup/ui-common/DropdownMenu';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import useResizeObserver from '@react-hook/resize-observer';
import { BAIFlex, filterOutEmpty } from 'backend.ai-ui';
import { isEmpty } from 'lodash-es';
import {
  ArrowRightLeftIcon,
  EllipsisVertical,
  EraserIcon,
  ScaleIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  X,
} from 'lucide-react';
import React, {
  startTransition,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface SyncSwitchProps {
  sync: boolean;
  onClick: (sync: boolean) => void;
}

const SyncSwitch: React.FC<SyncSwitchProps> = ({ sync, onClick }) => {
  const { t } = useTranslation();
  return (
    <>
      <Tooltip content={t('chatui.SyncInput')}>
        <IconButton
          variant="ghost"
          icon={sync ? <ToggleRightIcon /> : <ToggleLeftIcon />}
          label={t('chatui.SyncInput')}
          onClick={() => onClick(!sync)}
          style={{
            marginLeft: 8,
            color: sync ? 'var(--color-accent)' : undefined,
          }}
        />
      </Tooltip>
    </>
  );
};

interface ChatHeaderProps {
  project: ProjectContextOrNull;
  deploymentScope?: DeploymentSearchScope | null;
  showCompareMenuItem?: boolean;
  closable?: boolean;
  cloneable?: boolean;
  models: ChatModel[];
  modelId: string;
  onChangeModel: (modelId: string) => void;
  deploymentFrgmt?: ChatHeader_Deployment$key | null;
  onChangeDeployment: DeploymentSelectProps['onChange'];
  customEndpointURL?: string;
  onSelectCustomEndpoint?: () => void;
  agents: AIAgent[];
  agent?: AIAgent;
  onChangeAgent: (agent: AIAgent) => void;
  sync: boolean;
  onChangeSync: (sync: boolean) => void;
  fetchKey: string;
  onClearMessage?: () => void;
  onRemoveChat?: () => void;
  onAddChat?: () => void;
  parameters: ChatParameters;
  usingParameters: boolean;
  onChangeParameter: (
    usingParameters: boolean,
    parameters: ChatParameters,
  ) => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  project,
  deploymentScope,
  showCompareMenuItem,
  closable,
  cloneable,
  models,
  modelId,
  onChangeModel,
  deploymentFrgmt,
  onChangeDeployment,
  customEndpointURL,
  onSelectCustomEndpoint,
  agent,
  onChangeAgent,
  sync,
  onChangeSync,
  onRemoveChat,
  onAddChat,
  fetchKey,
  parameters,
  usingParameters,
  onChangeParameter,
  onClearMessage,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();

  const [isPendingDeploymentTransition, startDeploymentTransition] =
    useTransition();
  const [isPendingAgentTransition, startAgentTransition] = useTransition();

  // Using fragment instead of just the id to support future DeploymentSelect extensions
  const deployment = useFragment(
    graphql`
      fragment ChatHeader_Deployment on ModelDeployment {
        id
        entityId
        metadata {
          name
        }
      }
    `,
    deploymentFrgmt,
  );
  // The `deployments` chatting tab and DeploymentSelect both address a
  // deployment by its local UUID.
  const deploymentId = deployment?.entityId;

  // The deployments "chatting" tab addresses a deployment, not a URL.
  const canCompare = showCompareMenuItem && !customEndpointURL;
  const items: DropdownMenuOption[] = filterOutEmpty([
    canCompare && {
      label: t('chatui.CompareWithOtherModels'),
      icon: <ScaleIcon />,
      onClick: () => {
        webuiNavigate({
          pathname: buildProjectPath('deployments'),
          search: new URLSearchParams({
            tab: 'chatting',
            endpointId: deploymentId ?? '',
            modelId: modelId,
          }).toString(),
        });
      },
    },
    canCompare && {
      type: 'divider' as const,
    },
    {
      label: t('chatui.DeleteChatHistory'),
      icon: <EraserIcon />,
      onClick: () => {
        onClearMessage?.();
      },
    },
    closable && {
      type: 'divider' as const,
    },
    closable && {
      label: t('chatui.DeleteChattingSession'),
      icon: <X size="1em" />,
      variant: 'destructive' as const,
      onClick: () => {
        onRemoveChat?.();
      },
    },
  ]);

  const [experimentalAIAgents] = useBAISettingUserState(
    'experimental_ai_agents',
  );
  const { getEndpointBinding } = useAIAgent();
  const agentBinding = agent ? getEndpointBinding(agent.id) : undefined;

  const deploymentSelectProps: DeploymentListSelectProps = {
    project,
    fetchKey,
    isLoading: isPendingDeploymentTransition,
    onChange: (id) => {
      startDeploymentTransition(() => {
        onChangeDeployment?.(id);
      });
    },
    value: deploymentId,
    showDetailPageButton: true,
    customEndpointURL,
    onSelectCustomEndpoint,
  };

  const headerRef = useRef<HTMLDivElement>(null);
  const selectsRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const labelledActionsWidthRef = useRef(0);
  const [isCompact, setIsCompact] = useState(false);

  // Icon-only whenever the labelled actions would not fit on the selects' row.
  const fitActions = () => {
    const header = headerRef.current;
    const selects = selectsRef.current;
    const actions = actionsRef.current;
    if (!header || !selects || !actions) return;
    if (!isCompact) {
      labelledActionsWidthRef.current = actions.offsetWidth;
    }
    const selectItems = Array.from(selects.children) as HTMLElement[];
    const selectsGap = parseFloat(getComputedStyle(selects).columnGap) || 0;
    const selectsWidth =
      selectItems.reduce((sum, item) => sum + item.offsetWidth, 0) +
      selectsGap * Math.max(selectItems.length - 1, 0);
    const headerGap = parseFloat(getComputedStyle(header).columnGap) || 0;
    setIsCompact(
      selectsWidth + headerGap + labelledActionsWidthRef.current >
        header.clientWidth,
    );
  };
  // Once before the first paint, then only when the header or the selects resize.
  const fitOnMount = useEffectEvent(fitActions);
  useLayoutEffect(() => {
    fitOnMount();
  }, []);
  useResizeObserver(headerRef, fitActions);
  useResizeObserver(selectsRef, fitActions);

  return (
    <BAIFlex
      ref={headerRef}
      direction="row"
      justify="start"
      wrap="wrap"
      gap="xs"
      style={{
        minHeight: '56px',
        width: '100%',
        paddingTop: token('--spacing-2'),
        paddingBottom: token('--spacing-2'),
      }}
    >
      <BAIFlex
        ref={selectsRef}
        wrap="wrap"
        align="start"
        gap="xs"
        // Content-sized, so its ResizeObserver fires when a select appears.
        style={{
          flexGrow: 0,
          flexShrink: 1,
          flexBasis: 'auto',
        }}
      >
        {experimentalAIAgents && (
          <AIAgentSelect
            loading={isPendingAgentTransition}
            value={agent?.id}
            onChange={(_, agent: any) => {
              startAgentTransition(() => {
                onChangeAgent(agent);
              });
            }}
          />
        )}
        {!agentBinding?.endpoint_url &&
          (deploymentScope ? (
            <ScopedDeploymentSelect
              scope={deploymentScope}
              {...deploymentSelectProps}
            />
          ) : (
            <MyDeploymentSelect {...deploymentSelectProps} />
          ))}
        {!isEmpty(models) && (
          <ModelSelect
            models={models}
            deploymentName={
              customEndpointURL
                ? getCustomEndpointHost(customEndpointURL)
                : deployment?.metadata.name
            }
            value={modelId}
            onChange={(modelId) => {
              startTransition(() => {
                onChangeModel(modelId);
              });
            }}
          />
        )}
      </BAIFlex>
      <BAIFlex
        ref={actionsRef}
        gap="xs"
        style={{ zIndex: 1, flexShrink: 0, marginInlineStart: 'auto' }}
      >
        {closable && (
          <SyncSwitch
            sync={sync}
            onClick={(checked) => {
              startTransition(() => {
                onChangeSync(checked);
              });
            }}
          />
        )}
        <ChatParametersButton
          isIconOnly={isCompact}
          parameters={parameters}
          usingParameters={usingParameters}
          onChangeParameter={(usingParameters, parameters) => {
            startTransition(() => {
              onChangeParameter(usingParameters, parameters);
            });
          }}
        />
        {cloneable && (
          <Button
            variant="secondary"
            label={t('chatui.CreateCompareChat')}
            isIconOnly={isCompact}
            tooltip={isCompact ? t('chatui.CreateCompareChat') : undefined}
            onClick={() => onAddChat?.()}
            icon={<ArrowRightLeftIcon size="1em" />}
          />
        )}
        <DropdownMenu
          items={items}
          // The trigger sits at the card header's right edge, where the default
          // start-aligned, trigger-width popover has no room and clips labels.
          alignment="end"
          menuWidth="max-content"
          button={{
            variant: 'ghost',
            icon: <EllipsisVertical size="1em" />,
            label: t('button.MoreActions'),
            isIconOnly: true,
            style: { color: token('--color-text-secondary') },
          }}
        />
      </BAIFlex>
    </BAIFlex>
  );
};

export default ChatHeader;
