/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionDetail_revision$key } from '../../../__generated__/DeploymentRevisionDetail_revision.graphql';
import type { DeploymentSummaryCard_deployment$key } from '../../../__generated__/DeploymentSummaryCard_deployment.graphql';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import { countAvailableReplicas } from '../helper/availableReplicas';
import { Badge } from '@lablup/ui-common/Badge';
import { Link } from '@lablup/ui-common/Link';
import { Text } from '@lablup/ui-common/Text';
import { Stat } from '@lablup/ui-common/lab';
import {
  BAICard,
  BAIFlex,
  BAIRowWrapWithDividers,
  BAIText,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

// A token that expires later than this is not worth a line in the summary.
const TOKEN_EXPIRY_NOTICE_DAYS = 30;

interface DeploymentSummaryCardProps {
  deploymentFrgmt: DeploymentSummaryCard_deployment$key;
}

const DeploymentSummaryCard: React.FC<DeploymentSummaryCardProps> = ({
  deploymentFrgmt,
}) => {
  // Compiling would freeze the token expiry text and its 30-day notice while the page stays open.
  'use no memo';
  const { t } = useTranslation();
  const [drawerRevision, setDrawerRevision] = useState<{
    revisionFrgmt: DeploymentRevisionDetail_revision$key;
    status: 'current' | 'deploying';
  } | null>(null);

  const deployment = useFragment(
    graphql`
      fragment DeploymentSummaryCard_deployment on ModelDeployment
      @argumentDefinitions(now: { type: "DateTime!" }) {
        networkAccess {
          endpointUrl
          openToPublic
        }
        replicaState {
          desiredReplicaCount
        }
        healthyReplicas: replicas(
          filter: {
            status: { equals: RUNNING }
            healthStatus: { equals: HEALTHY }
          }
        ) {
          count
        }
        # A replica awaiting its first check, or one of a revision without a health check.
        uncheckedReplicas: replicas(
          filter: {
            status: { equals: RUNNING }
            healthStatus: { equals: NOT_CHECKED }
          }
          limit: 100
        ) {
          count
          edges {
            node {
              id
              revisionId
            }
          }
        }
        currentRevision {
          id
          fieldId
          revisionNumber
          modelDefinition {
            models {
              service {
                healthCheck {
                  enable
                }
              }
            }
          }
          modelRuntimeConfig {
            runtimeVariant {
              name
            }
          }
          ...DeploymentRevisionDetail_revision
        }
        deployingRevision {
          id
          fieldId
          revisionNumber
          modelDefinition {
            models {
              service {
                healthCheck {
                  enable
                }
              }
            }
          }
          ...DeploymentRevisionDetail_revision
        }
        # A NULL expiresAt never expires, and no DateTimeFilter matches NULL, so
        # valid tokens are all tokens minus the expired ones.
        accessTokens {
          count
        }
        expiredAccessTokens: accessTokens(
          filter: { expiresAt: { before: $now } }
        ) {
          count
        }
        expiringAccessTokens: accessTokens(
          filter: { expiresAt: { after: $now } }
          orderBy: [{ field: EXPIRES_AT, direction: ASC }]
          limit: 100
        ) {
          edges {
            node {
              id
              expiresAt
            }
          }
        }
      }
    `,
    deploymentFrgmt,
  );

  const endpointUrl = deployment.networkAccess.endpointUrl;
  const desiredReplicas = deployment.replicaState?.desiredReplicaCount ?? 0;
  const currentRevision = deployment.currentRevision;
  // A rollout can mix a revision with a health check and one without.
  const availableReplicas = countAvailableReplicas({
    healthyCount: deployment.healthyReplicas?.count ?? 0,
    uncheckedCount: deployment.uncheckedReplicas?.count ?? 0,
    uncheckedRevisionIds: (deployment.uncheckedReplicas?.edges ?? []).map(
      (edge) => edge.node.revisionId,
    ),
    revisions: [currentRevision, deployment.deployingRevision].flatMap(
      (revision) =>
        revision
          ? [
              {
                fieldId: revision.fieldId,
                hasHealthCheck: !!revision.modelDefinition?.models?.some(
                  (model) => model?.service?.healthCheck?.enable,
                ),
              },
            ]
          : [],
    ),
  });
  const deployingRevision =
    deployment.deployingRevision &&
    deployment.deployingRevision.id !== currentRevision?.id
      ? deployment.deployingRevision
      : null;
  // The query's `now` is the start of the minute, so the soonest expiries it
  // lists can include tokens that expired since then.
  const listedExpiries = (deployment.expiringAccessTokens?.edges ?? []).map(
    (edge) => edge.node.expiresAt,
  );
  const expiredSinceQuery = listedExpiries.filter(
    (expiresAt) => !!expiresAt && !dayjs(expiresAt).isAfter(dayjs()),
  ).length;
  const nearestExpiry = listedExpiries[expiredSinceQuery];
  const validTokenCount = Math.max(
    (deployment.accessTokens?.count ?? 0) -
      (deployment.expiredAccessTokens?.count ?? 0) -
      expiredSinceQuery,
    0,
  );
  const isNearestExpirySoon =
    !!nearestExpiry &&
    dayjs(nearestExpiry).diff(dayjs(), 'day') < TOKEN_EXPIRY_NOTICE_DAYS;

  const accessDescription = deployment.networkAccess.openToPublic
    ? t('deployment.summary.PublicAccess')
    : isNearestExpirySoon
      ? t('deployment.summary.ValidTokensWithExpiry', {
          count: validTokenCount,
          expiry: dayjs(nearestExpiry).fromNow(),
        })
      : t('deployment.summary.ValidTokens', { count: validTokenCount });

  // TODO(needs-backend): the manager has no `activatedAt` on a revision and no
  // served-model-name field, so the summary shows neither (#12028).
  return (
    <BAICard
      data-testid="deployment-summary"
      // Stat draws its label and description at the supporting size (12px).
      style={
        {
          '--text-supporting-size': 'var(--text-body-size)',
        } as React.CSSProperties
      }
    >
      <BAIRowWrapWithDividers itemStyle={{ flex: '1 1 200px', minWidth: 0 }}>
        <Stat
          size="sm"
          label={t('deployment.EndpointUrl')}
          value={
            endpointUrl ? (
              <BAIText copyable ellipsis style={{ maxWidth: '100%' }}>
                {endpointUrl}
              </BAIText>
            ) : (
              <Text color="secondary">
                {t('deployment.summary.EndpointNotReady')}
              </Text>
            )
          }
          description={
            endpointUrl
              ? undefined
              : t('deployment.summary.EndpointNotReadyDescription')
          }
        />
        <Stat
          size="sm"
          label={t('deployment.Replicas')}
          value={`${availableReplicas} / ${desiredReplicas}`}
          description={t('deployment.summary.AvailableOfDesired')}
        />
        <Stat
          size="sm"
          label={t('deployment.CurrentRevision')}
          value={
            <BAIFlex gap="xs" align="center" wrap="wrap">
              {currentRevision ? (
                <Link
                  type="inherit"
                  onClick={() =>
                    setDrawerRevision({
                      revisionFrgmt: currentRevision,
                      status: 'current',
                    })
                  }
                >
                  {`#${currentRevision.revisionNumber}`}
                </Link>
              ) : (
                '-'
              )}
              {deployingRevision && (
                <Badge
                  variant="warning"
                  label={
                    <Link
                      type="inherit"
                      color="inherit"
                      hasUnderline
                      onClick={() =>
                        setDrawerRevision({
                          revisionFrgmt: deployingRevision,
                          status: 'deploying',
                        })
                      }
                    >
                      {t('deployment.summary.ApplyingRevisionNumber', {
                        revisionNumber: deployingRevision.revisionNumber,
                      })}
                    </Link>
                  }
                />
              )}
            </BAIFlex>
          }
          description={
            currentRevision?.modelRuntimeConfig.runtimeVariant?.name ??
            (currentRevision || deployingRevision
              ? undefined
              : t('deployment.summary.NoRevision'))
          }
        />
        <Stat
          size="sm"
          label={t('deployment.summary.Access')}
          value={
            deployment.networkAccess.openToPublic
              ? t('deployment.Public')
              : t('deployment.Private')
          }
          description={accessDescription}
        />
      </BAIRowWrapWithDividers>
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          open={!!drawerRevision}
          revisionFrgmt={drawerRevision?.revisionFrgmt}
          status={drawerRevision?.status}
          title={
            drawerRevision?.status === 'deploying'
              ? t('deployment.ApplyingRevisionDetail')
              : undefined
          }
          onClose={() => setDrawerRevision(null)}
        />
      </BAIUnmountAfterClose>
    </BAICard>
  );
};

export default DeploymentSummaryCard;
