/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAISettingUserState } from '../../../../hooks/useBAISetting';
import { useProjectPath } from '../../../../hooks/useRouteScope';
import { Banner, type BannerProps } from '@lablup/ui-common/Banner';
import { BAILink } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

/** The address of an agent answered 401 or 403 to the agent's key. */
const AgentKeyRejectedBanner: React.FC<
  Pick<BannerProps, 'status' | 'style'>
> = (props) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const [experimentalAIAgents] = useBAISettingUserState(
    'experimental_ai_agents',
  );

  return (
    <Banner
      {...props}
      role="alert"
      title={t('chatui.customEndpoint.error.Unauthorized')}
      description={t('chatui.customEndpoint.error.UnauthorizedHint')}
      endContent={
        experimentalAIAgents ? (
          // The chat also renders on admin pages, which have no agents page.
          <BAILink to={buildProjectPath('ai-agent', { scope: 'project' })}>
            {t('webui.menu.AIAgents')}
          </BAILink>
        ) : undefined
      }
    />
  );
};

export default AgentKeyRejectedBanner;
