/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// `Form`/`FormInstance` state engine stays (SHIM); visuals are BAIFormItem.
import { Form, type FormInstance } from '../../form-engine';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useProjectPath } from '../../hooks/useRouteScope';
import BAIFormItem from '../BAIFormItem';
import DeploymentTokenSelect from './DeploymentTokenSelect';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { useTheme } from '@lablup/ui-common/theme';
import useResizeObserver from '@react-hook/resize-observer';
import { BAIFlex, BAILink, BAITextInput } from 'backend.ai-ui';
import { RotateCw } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type CustomModelFormValues = {
  baseURL?: string;
  basePath?: string;
  token?: string;
};

type CustomModelFormProps = {
  deploymentUrl?: string;
  basePath?: string;
  token?: string;
  /** `false` for an agent's external URL, whose key is part of the agent. */
  hasTokenField?: boolean;
  /** The agent's external URL answered 401 or 403. */
  isAgentKeyRejected?: boolean;
  deploymentId?: string | null;
  currentProjectId?: string | null;
  loading: boolean;
  hasNoDesiredReplicas?: boolean;
  onSubmit?: (formData: CustomModelFormValues) => void;
};

const CustomModelForm: React.FC<CustomModelFormProps> = ({
  deploymentUrl,
  basePath,
  token,
  hasTokenField = true,
  isAgentKeyRejected = false,
  deploymentId,
  currentProjectId,
  loading,
  hasNoDesiredReplicas,
  onSubmit,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const [experimentalAIAgents] = useBAISettingUserState(
    'experimental_ai_agents',
  );
  const { token: themeToken } = useTheme();
  const formRef = useRef<FormInstance>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [shrinkControlSize, setShrinkControlSize] = useState<boolean>(true);
  useResizeObserver(containerRef, ({ contentRect }) => {
    setShrinkControlSize(contentRect.width < 480);
  });

  return (
    <BAIFlex
      direction="row"
      style={{
        padding: themeToken('--spacing-4'),
        paddingInline: themeToken('--spacing-4'),
        backgroundColor: themeToken('--color-background-surface'),
        overflow: 'hidden',
        borderBottom: `1px solid ${themeToken('--color-border')}`,
      }}
      ref={containerRef}
    >
      <Form
        ref={formRef}
        layout="horizontal"
        size="small"
        style={{ flex: 1 }}
        key={deploymentUrl}
        initialValues={{
          basePath: basePath,
          token: token,
        }}
      >
        {hasNoDesiredReplicas ? (
          <Banner
            role="alert"
            status="warning"
            title={t('chatui.NoDesiredReplicas')}
            style={{ marginBottom: themeToken('--spacing-4') }}
          />
        ) : null}
        {isAgentKeyRejected ? (
          <Banner
            role="alert"
            status="warning"
            title={t('chatui.customEndpoint.error.Unauthorized')}
            description={t('chatui.customEndpoint.error.UnauthorizedHint')}
            endContent={
              experimentalAIAgents ? (
                <BAILink to={buildProjectPath('ai-agent')}>
                  {t('webui.menu.AIAgents')}
                </BAILink>
              ) : undefined
            }
            style={{ marginBottom: themeToken('--spacing-4') }}
          />
        ) : (
          <Banner
            role="alert"
            status="warning"
            title={t('chatui.CannotFindModel')}
            style={{ marginBottom: themeToken('--spacing-4') }}
          />
        )}
        <BAIFormItem label={t('modelService.BasePath')} name="basePath">
          <BAITextInput
            aria-label={t('modelService.BasePath')}
            placeholder="v1"
            disabled={loading}
          />
        </BAIFormItem>
        {hasTokenField ? (
          <BAIFormItem label={t('modelService.Token')} name="token">
            <DeploymentTokenSelect
              loading={loading}
              disabled={loading}
              deploymentId={deploymentId}
              currentProjectId={currentProjectId}
              style={
                deploymentId
                  ? { width: 'fit-content' }
                  : { width: shrinkControlSize ? '100%' : '200px' }
              }
            />
          </BAIFormItem>
        ) : null}
        <Button
          icon={<RotateCw size="1em" />}
          isLoading={loading}
          variant="secondary"
          label={t('button.RefreshModelInformation')}
          onClick={() => {
            onSubmit?.({
              basePath: formRef.current?.getFieldValue('basePath') ?? '',
              token: formRef.current?.getFieldValue('token'),
            });
          }}
        />
      </Form>
    </BAIFlex>
  );
};

export { CustomModelForm };
