/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  launcherValueFromHistory,
  reviewStepOf,
} from '../../../helper/sessionLauncherHistory';
import { useWebUINavigate } from '../../../hooks';
import { useAccessibleProjects } from '../../../hooks/useAccessibleProjects';
import { useProjectPath } from '../../../hooks/useRouteScope';
import type { SessionLauncherFormValue } from '../../../pages/SessionLauncherPage/SessionLauncherPage';
import { DeploymentFirstRevisionModal } from '../../DeploymentAddRevisionModal';
import DeploymentSettingModal from '../../DeploymentSettingModal';
import FolderCreateModal from '../../FolderCreateModal';
import SessionTemplateModal from '../../SessionTemplateModal';
import StartFromURLModal from '../../StartFromURLModal';
import PanelFrame from '../PanelFrame';
import type { PanelComponentProps } from '../types';
import { useDashboardProject } from '../useDashboardFilters';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBatchSessionIcon,
  BAIFlex,
  BAIInteractiveSessionIcon,
  BAINewFolderIcon,
  BAIUnmountAfterClose,
  BAIURLStartIcon,
} from 'backend.ai-ui';
import { Grid2x2Plus, History } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface StartActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  buttonLabel: string;
  onClick: () => void;
}

/** One of the Start page's actions as a small dashboard card: header, a short description, a button. */
const StartActionCard: React.FC<StartActionCardProps> = ({
  title,
  description,
  icon,
  buttonLabel,
  onClick,
}) => {
  'use memo';
  return (
    <PanelFrame title={title} icon={icon}>
      <BAIFlex direction="column" align="start" gap="sm">
        {/* Always two lines tall, so every card's button sits at the same height. */}
        <Text type="supporting" maxLines={2} style={{ minHeight: '2lh' }}>
          {description}
        </Text>
        <Button variant="primary" label={buttonLabel} onClick={onClick} />
      </BAIFlex>
    </PanelFrame>
  );
};

/** Opens the launcher's recent history; a pick lands on the launcher's review step with that session's settings. */
export const RecentHistoryPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <>
      <StartActionCard
        title={t('start.StartSessionFromRecentHistory')}
        description={t('start.RecentHistoryDesc')}
        buttonLabel={t('start.button.ViewRecentHistory')}
        icon={<History size="1em" />}
        onClick={() => setIsModalOpen(true)}
      />
      <BAIUnmountAfterClose>
        <SessionTemplateModal
          open={isModalOpen}
          onRequestClose={(formValue) => {
            setIsModalOpen(false);
            if (!formValue) return;
            const params = new URLSearchParams({
              step: String(reviewStepOf(formValue.sessionType)),
              formValues: JSON.stringify(launcherValueFromHistory(formValue)),
            });
            webuiNavigate(
              `${buildProjectPath('session/start')}?${params.toString()}`,
            );
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export const StartSessionPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  return (
    <StartActionCard
      title={t('start.StartSession')}
      description={t('start.StartSessionDesc')}
      buttonLabel={t('start.button.StartSession')}
      icon={<BAIInteractiveSessionIcon />}
      onClick={() => webuiNavigate(buildProjectPath('session/start'))}
    />
  );
};

export const StartBatchSessionPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  return (
    <StartActionCard
      title={t('start.StartBatchSession')}
      description={t('start.StartBatchSessionDesc')}
      buttonLabel={t('start.button.StartSession')}
      icon={<BAIBatchSessionIcon />}
      onClick={() => {
        const launcherValue: DeepPartial<SessionLauncherFormValue> = {
          sessionType: 'batch',
        };
        const params = new URLSearchParams({
          step: '0',
          formValues: JSON.stringify(launcherValue),
        });
        webuiNavigate(
          `${buildProjectPath('session/start')}?${params.toString()}`,
        );
      }}
    />
  );
};

export const CreateFolderPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const project = useDashboardProject();
  const { personalProject } = useAccessibleProjects();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <StartActionCard
        title={t('start.CreateFolder')}
        description={t('start.CreateFolderDesc')}
        buttonLabel={t('start.button.CreateFolder')}
        icon={<BAINewFolderIcon />}
        onClick={() => setIsOpen(true)}
      />
      <BAIUnmountAfterClose>
        <FolderCreateModal
          open={isOpen}
          project={project}
          autoMountScopeType={
            project && project.id === personalProject?.id ? 'USER' : 'PROJECT'
          }
          onRequestClose={(response) => {
            setIsOpen(false);
            if (response) webuiNavigate(buildProjectPath('data'));
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export const StartDeploymentPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const project = useDashboardProject();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <StartActionCard
        title={t('start.StartDeployment')}
        description={t('start.StartDeploymentDesc')}
        buttonLabel={t('start.button.StartDeployment')}
        icon={<Grid2x2Plus size="1em" />}
        onClick={() =>
          project
            ? setIsOpen(true)
            : webuiNavigate(buildProjectPath('deployments'))
        }
      />
      {project && (
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            {/* On success the modal itself opens the new deployment's page. */}
            <DeploymentSettingModal
              open={isOpen}
              project={project}
              FirstRevisionModal={DeploymentFirstRevisionModal}
              onRequestClose={() => setIsOpen(false)}
            />
          </BAIUnmountAfterClose>
        </Suspense>
      )}
    </>
  );
};

export const StartFromURLPanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <StartActionCard
        title={t('start.StartFromURL')}
        description={t('start.StartFromURLDesc')}
        buttonLabel={t('start.button.StartNow')}
        icon={<BAIURLStartIcon />}
        onClick={() => setIsOpen(true)}
      />
      <BAIUnmountAfterClose>
        <StartFromURLModal open={isOpen} onCancel={() => setIsOpen(false)} />
      </BAIUnmountAfterClose>
    </>
  );
};
