/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionDetail_modelRevision$key } from '../__generated__/DeploymentRevisionDetail_modelRevision.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../__generated__/DeploymentRevisionDetail_revision.graphql';
import DeploymentRevisionDetail from './DeploymentRevisionDetail';
import { BAIDrawer, type BAIDrawerProps, BAISkeleton } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

type RevisionStatus = 'current' | 'deploying' | 'none';

interface DeploymentRevisionDetailDrawerProps extends Omit<
  BAIDrawerProps,
  'title' | 'children'
> {
  revisionFrgmt?: DeploymentRevisionDetail_revision$key | null;
  modelRevisionFrgmt?: DeploymentRevisionDetail_modelRevision$key | null;
  isModelDeployment?: boolean;
  status?: RevisionStatus;
  /** Heading text; defaults to the shared "Revision detail" string. */
  title?: string;
}

const DeploymentRevisionDetailDrawer: React.FC<
  DeploymentRevisionDetailDrawerProps
> = ({
  revisionFrgmt,
  modelRevisionFrgmt,
  isModelDeployment,
  status,
  title,
  ...drawerProps
}) => {
  'use memo';
  const { t } = useTranslation();

  const heading = title ?? t('deployment.RevisionDetail');

  return (
    <BAIDrawer {...drawerProps} side="end" size={736} title={heading}>
      {revisionFrgmt ? (
        <DeploymentRevisionDetail
          revisionFrgmt={revisionFrgmt}
          modelRevisionFrgmt={modelRevisionFrgmt}
          isModelDeployment={isModelDeployment}
          status={status}
        />
      ) : (
        <BAISkeleton />
      )}
    </BAIDrawer>
  );
};

export default DeploymentRevisionDetailDrawer;
