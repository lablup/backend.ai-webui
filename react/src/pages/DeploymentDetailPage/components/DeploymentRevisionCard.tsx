/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionCard_deployment$key } from '../../../__generated__/DeploymentRevisionCard_deployment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { deploymentKindOf } from '../../../helper/deploymentKind';
import DeploymentAuditLogTab from './DeploymentAuditLogTab';
import DeploymentCurrentRevisionTab from './DeploymentCurrentRevisionTab';
import DeploymentRevisionHistoryTab from './DeploymentRevisionHistoryTab';
import ModelDeploymentAuditLog from './ModelDeploymentAuditLog';
import { BAISkeleton, BAICard } from 'backend.ai-ui';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentRevisionCardProps {
  deploymentFrgmt: DeploymentRevisionCard_deployment$key | null;
  revisionFetchKey: string;
  /** The page's refresh key. */
  fetchKey: string;
  revisionCardRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * DeploymentRevisionCard — top-level revision card on the Deployment detail
 * page. A thin tabbed container: it owns the `BAICard` and the tab state. Each
 * tab's content lives in its own component (revision history / current
 * revision / audit log).
 */
const DeploymentRevisionCard: React.FC<DeploymentRevisionCardProps> = ({
  deploymentFrgmt,
  revisionFetchKey,
  fetchKey,
  revisionCardRef,
}) => {
  'use memo';
  const { t } = useTranslation();

  const deployment = useFragment(
    graphql`
      fragment DeploymentRevisionCard_deployment on Deployment {
        id
        entityId
        projectId
        domainId
        managedBy
        ...DeploymentCurrentRevisionTab_deployment
        ...DeploymentRevisionHistoryTab_deployment
      }
    `,
    deploymentFrgmt,
  );

  const [activeRevisionTab, setActiveRevisionTab] = useQueryState(
    'revisionTab',
    {
      ...parseAsStringLiteral([
        'currentRevision',
        'revisionHistory',
        'auditLog',
      ] as const).withDefault('revisionHistory'),
      history: 'replace' as const,
      scroll: false,
    },
  );

  return (
    <BAICard
      ref={revisionCardRef}
      activeTabKey={activeRevisionTab}
      onTabChange={(key) => {
        if (
          key === 'currentRevision' ||
          key === 'revisionHistory' ||
          key === 'auditLog'
        ) {
          void setActiveRevisionTab(key);
        }
      }}
      tabList={[
        {
          key: 'revisionHistory',
          label: t('deployment.RevisionHistory'),
        },
        {
          key: 'currentRevision',
          label: t('deployment.CurrentRevision'),
        },
        {
          key: 'auditLog',
          label: t('auditLog.AuditLog'),
        },
      ]}
    >
      {activeRevisionTab === 'currentRevision' && (
        <BAIErrorBoundary resetKeys={[revisionFetchKey]}>
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <DeploymentCurrentRevisionTab
              deploymentFrgmt={deployment}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      )}
      {activeRevisionTab === 'revisionHistory' && deployment && (
        <BAIErrorBoundary resetKeys={[revisionFetchKey]}>
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <DeploymentRevisionHistoryTab
              deploymentFrgmt={deployment}
              deploymentId={deployment.entityId}
              fetchKey={revisionFetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      )}
      {activeRevisionTab === 'auditLog' &&
        deployment &&
        (deploymentKindOf(deployment.managedBy) === 'model' ? (
          <BAIErrorBoundary resetKeys={[deployment.entityId]}>
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ModelDeploymentAuditLog
                key={deployment.entityId}
                deploymentId={deployment.entityId}
                targetScope={{
                  projectId: deployment.projectId,
                  domainId: deployment.domainId,
                }}
                tableSettings={{}}
              />
            </Suspense>
          </BAIErrorBoundary>
        ) : (
          <DeploymentAuditLogTab
            deploymentId={deployment.entityId}
            targetScope={{
              projectId: deployment.projectId,
              domainId: deployment.domainId,
            }}
          />
        ))}
    </BAICard>
  );
};

export default DeploymentRevisionCard;
