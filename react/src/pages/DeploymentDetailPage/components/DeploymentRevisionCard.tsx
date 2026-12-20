/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddRevisionModal_revisionSource$key } from '../../../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import type { DeploymentRevisionCard_deployment$key } from '../../../__generated__/DeploymentRevisionCard_deployment.graphql';
import type { RevisionSettingGroup } from '../helper/revisionSettingsDiff';
import DeploymentAuditLogTab from './DeploymentAuditLogTab';
import DeploymentCurrentRevisionTab from './DeploymentCurrentRevisionTab';
import DeploymentRevisionHistoryTab from './DeploymentRevisionHistoryTab';
import { BAISkeleton, BAIButton, BAICard, BAIFlex } from 'backend.ai-ui';
import { Pencil, PlusIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import React, { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentRevisionCardProps {
  deploymentFrgmt: DeploymentRevisionCard_deployment$key | null;
  revisionFetchKey: string;
  onAddRevision: () => void;
  /** Opens the settings editor from a revision, at a group or the first one. */
  onEditRevision: (
    source: DeploymentAddRevisionModal_revisionSource$key,
    group?: RevisionSettingGroup,
  ) => void;
  revisionCardRef?: React.RefObject<HTMLDivElement | null>;
  /**
   * Why "Edit Settings" and "Add Revision" are unavailable, decided by the page.
   * The reason IS the flag (FR-3679): `undefined` enables, a string disables.
   */
  addRevisionDisabledReason?: string;
}

/**
 * The Revision tab's card: its widget tabs and the primary action, "Edit
 * Settings" from the current revision, or "Add Revision" when there is none.
 */
const DeploymentRevisionCard: React.FC<DeploymentRevisionCardProps> = ({
  deploymentFrgmt,
  revisionFetchKey,
  onAddRevision,
  onEditRevision,
  revisionCardRef,
  addRevisionDisabledReason,
}) => {
  const { t } = useTranslation();

  const deployment = useFragment(
    graphql`
      fragment DeploymentRevisionCard_deployment on ModelDeployment {
        id
        entityId
        currentRevision {
          id
          ...DeploymentAddRevisionModal_revisionSource
        }
        ...DeploymentCurrentRevisionTab_deployment
        ...DeploymentRevisionHistoryTab_deployment
      }
    `,
    deploymentFrgmt,
  );
  const currentRevision = deployment?.currentRevision;

  const [activeRevisionTab, setActiveRevisionTab] = useQueryState(
    'revisionTab',
    {
      ...parseAsStringLiteral([
        'currentRevision',
        'revisionHistory',
        'auditLog',
      ] as const).withDefault('currentRevision'),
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
          key: 'currentRevision',
          label: t('deployment.CurrentRevision'),
        },
        {
          key: 'revisionHistory',
          label: t('deployment.RevisionHistory'),
        },
        {
          key: 'auditLog',
          label: t('auditLog.AuditLog'),
        },
      ]}
      tabBarExtraContent={
        <BAIFlex gap="xs" align="center">
          {/* `action` (not `onClick`) opens the modal in a transition, so the
              page stays interactive while it mounts. */}
          {currentRevision ? (
            <BAIButton
              type="primary"
              icon={<Pencil />}
              disabled={!!addRevisionDisabledReason}
              title={addRevisionDisabledReason}
              action={async () => {
                onEditRevision(currentRevision);
              }}
            >
              {t('deployment.editSettings.EditSettings')}
            </BAIButton>
          ) : (
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              disabled={!!addRevisionDisabledReason}
              title={addRevisionDisabledReason}
              action={async () => {
                onAddRevision();
              }}
            >
              {t('deployment.AddRevision')}
            </BAIButton>
          )}
        </BAIFlex>
      }
    >
      {activeRevisionTab === 'currentRevision' && (
        <DeploymentCurrentRevisionTab
          deploymentFrgmt={deployment}
          editDisabledReason={addRevisionDisabledReason}
          onEditRevision={onEditRevision}
        />
      )}
      {activeRevisionTab === 'revisionHistory' && deployment && (
        <ErrorBoundary
          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
          fallback={null}
        >
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <DeploymentRevisionHistoryTab
              deploymentFrgmt={deployment}
              deploymentId={deployment.id}
              fetchKey={revisionFetchKey}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      {activeRevisionTab === 'auditLog' && deployment && (
        <DeploymentAuditLogTab deploymentId={deployment.entityId} />
      )}
    </BAICard>
  );
};

export default DeploymentRevisionCard;
