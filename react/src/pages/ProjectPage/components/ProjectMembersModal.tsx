/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ProjectMemberList from './ProjectMemberList';
import {
  BAIButton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISkeleton,
} from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

interface ProjectMembersModalProps extends Omit<
  BAIModalProps,
  'children' | 'title' | 'footer'
> {
  /** Local UUID of the project. */
  projectId: string;
  projectName: string;
}

const ProjectMembersModal = ({
  projectId,
  projectName,
  onCancel,
  ...modalProps
}: ProjectMembersModalProps) => {
  'use memo';
  const { t } = useTranslation();

  return (
    <BAIModal
      {...modalProps}
      title={t('project.ManageMembersOf', { name: projectName })}
      width={720}
      onCancel={onCancel}
      footer={
        <BAIFlex justify="end" style={{ width: '100%' }}>
          <BAIButton onClick={onCancel}>{t('button.Close')}</BAIButton>
        </BAIFlex>
      }
    >
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <ProjectMemberList projectId={projectId} />
        </Suspense>
      </BAIErrorBoundary>
    </BAIModal>
  );
};

export default ProjectMembersModal;
