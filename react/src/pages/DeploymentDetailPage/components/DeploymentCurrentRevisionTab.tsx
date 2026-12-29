/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentCurrentRevisionTabModelQuery } from '../../../__generated__/DeploymentCurrentRevisionTabModelQuery.graphql';
import type { DeploymentCurrentRevisionTab_deployment$key } from '../../../__generated__/DeploymentCurrentRevisionTab_deployment.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../../../__generated__/DeploymentRevisionDetail_revision.graphql';
import DeploymentRevisionDetail from '../../../components/DeploymentRevisionDetail';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import { deploymentKindOf } from '../../../helper/deploymentKind';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { LoaderCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface DeploymentCurrentRevisionTabProps {
  deploymentFrgmt:
    DeploymentCurrentRevisionTab_deployment$key | null | undefined;
  /** The page's refresh key. */
  fetchKey?: string;
}

/**
 * DeploymentCurrentRevisionTab — content of the "Current revision" tab inside
 * `DeploymentRevisionCard`. Shows the active revision detail and the "applying"
 * banner while a different revision is rolling out. The rollout poll itself
 * lives at the page level (`DeploymentDetailPage` drives the page query's
 * auto-refetch via `BAIFetchKeyButton`'s `autoUpdateDelay`), so it keeps
 * running even when the user switches to another revision sub-tab and this
 * component unmounts.
 */
const DeploymentCurrentRevisionTab: React.FC<
  DeploymentCurrentRevisionTabProps
> = ({ deploymentFrgmt, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();

  const deployment = useFragment(
    graphql`
      fragment DeploymentCurrentRevisionTab_deployment on Deployment {
        id
        entityId
        managedBy
        currentRevision {
          id
          fieldId
          revisionNumber
          ...DeploymentRevisionDetail_revision
        }
        targetRevision {
          id
          fieldId
          revisionNumber
          ...DeploymentRevisionDetail_revision
        }
      }
    `,
    deploymentFrgmt,
  );

  const isModelDeployment = deploymentKindOf(deployment?.managedBy) === 'model';
  const currentRevision = deployment?.currentRevision;
  const targetRevision = deployment?.targetRevision;

  const { modelDeployment } =
    useLazyLoadQuery<DeploymentCurrentRevisionTabModelQuery>(
      graphql`
        query DeploymentCurrentRevisionTabModelQuery(
          $id: UUID!
          $isModelDeployment: Boolean!
        ) {
          modelDeployment(id: $id) @include(if: $isModelDeployment) {
            currentRevision {
              deploymentRevisionId
              ...DeploymentRevisionDetail_modelRevision
            }
            # The revision being applied is not the current one yet.
            revisions(limit: 100) {
              items {
                deploymentRevisionId
                ...DeploymentRevisionDetail_modelRevision
              }
            }
          }
        }
      `,
      { id: deployment?.entityId ?? '', isModelDeployment },
      {
        // A page refresh or a new current or target revision reads them again.
        fetchKey: `${fetchKey}-${currentRevision?.id}-${targetRevision?.id}`,
        fetchPolicy: isModelDeployment ? 'store-and-network' : 'store-only',
      },
    );
  const modelRevisionOf = (deploymentRevisionId?: string) =>
    _.find(
      _.compact([
        modelDeployment?.currentRevision,
        ...(modelDeployment?.revisions.items ?? []),
      ]),
      { deploymentRevisionId },
    );

  const [drawerState, setDrawerState] = useState<{
    revisionFrgmt: DeploymentRevisionDetail_revision$key;
    revisionId?: string;
    status?: 'current' | 'deploying' | 'none';
    title?: string;
  } | null>(null);

  const handleShowRevisionDrawer = (
    frgmt: DeploymentRevisionDetail_revision$key,
    revisionId?: string,
    status?: 'current' | 'deploying' | 'none',
    title?: string,
  ) => {
    setDrawerState({ revisionFrgmt: frgmt, revisionId, status, title });
  };

  const isDeployingDifferentRevision =
    !!targetRevision && targetRevision.id !== currentRevision?.id;

  return (
    <>
      {isDeployingDifferentRevision && (
        <Banner
          role="status"
          status="info"
          icon={<LoaderCircle className="bai-icon-spin" size="1em" />}
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.ApplyingRevision', {
            revisionNumber:
              targetRevision.revisionNumber != null
                ? `#${targetRevision.revisionNumber}`
                : targetRevision.fieldId,
          })}
          endContent={
            <Button
              variant="secondary"
              label={t('deployment.ViewRevision')}
              onClick={() =>
                handleShowRevisionDrawer(
                  targetRevision,
                  targetRevision.fieldId,
                  'deploying',
                  t('deployment.ApplyingRevisionDetail'),
                )
              }
            />
          }
        />
      )}
      {currentRevision ? (
        <DeploymentRevisionDetail
          revisionFrgmt={currentRevision}
          modelRevisionFrgmt={modelRevisionOf(currentRevision.fieldId)}
          isModelDeployment={isModelDeployment}
          status="current"
        />
      ) : !isDeployingDifferentRevision ? (
        // PILOT-DECISION: antd `Empty image={PRESENTED_IMAGE_SIMPLE}` →
        // `EmptyState`. The former `description` string becomes the required
        // `title`; the simple placeholder illustration is dropped (EmptyState
        // renders fine without an icon; no icon carries equivalent meaning).
        <EmptyState title={t('deployment.NoCurrentRevisionDeployed')} />
      ) : null}
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          revisionFrgmt={drawerState?.revisionFrgmt}
          modelRevisionFrgmt={modelRevisionOf(drawerState?.revisionId)}
          isModelDeployment={isModelDeployment}
          status={drawerState?.status}
          title={drawerState?.title}
          open={!!drawerState}
          onClose={() => setDrawerState(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DeploymentCurrentRevisionTab;
