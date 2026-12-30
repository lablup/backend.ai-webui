/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddRevisionModal_revisionSource$key } from '../../../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import type { DeploymentStartupDiagnosisQuery } from '../../../__generated__/DeploymentStartupDiagnosisQuery.graphql';
import type { RevisionSettingGroup } from '../helper/revisionSettingsDiff';
import { useActivateDeploymentRevision } from '../hooks/useActivateDeploymentRevision';
import DeploymentReplicaStartup from './DeploymentReplicaStartup';
import { Button } from '@lablup/ui-common/Button';
import { Heading } from '@lablup/ui-common/Heading';
import { List, ListItem } from '@lablup/ui-common/List';
import { Text } from '@lablup/ui-common/Text';
import { typeScaleVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  BAIPopconfirm,
  BAISkeleton,
  INITIAL_FETCH_KEY,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// The theme's level 6 heading is 10px; a sub-section title takes the label size.
const styles = stylex.create({
  sectionTitle: {
    fontSize: typeScaleVars['--text-label-size'],
    lineHeight: typeScaleVars['--text-label-leading'],
  },
});

export interface DeploymentStartupDiagnosisProps {
  /** Relay global id of the deployment. */
  deploymentId: string;
  /** The revision being started: the deploying one, else the current one. */
  revision: { fieldId: string; revisionNumber: number };
  fetchKey: string;
  /** Changes when the container log should be fetched again. */
  logFetchKey: string;
  /** Disables the edit entries and says why, as the page's Add Revision. */
  addRevisionDisabledReason?: string;
  onAddRevisionFrom: (
    source: DeploymentAddRevisionModal_revisionSource$key,
    group?: RevisionSettingGroup,
  ) => void;
  onRevisionApplied: () => void;
  onOpenRevisionHistory: () => void;
}

/**
 * Where the newest replica of the revision being started is, and what the
 * user can do about it.
 */
const DeploymentStartupDiagnosis: React.FC<DeploymentStartupDiagnosisProps> = ({
  deploymentId,
  revision,
  fetchKey,
  logFetchKey,
  addRevisionDisabledReason,
  onAddRevisionFrom,
  onRevisionApplied,
  onOpenRevisionHistory,
}) => {
  const { t } = useTranslation();
  const activateRevision = useActivateDeploymentRevision();

  const { deployment } = useLazyLoadQuery<DeploymentStartupDiagnosisQuery>(
    graphql`
      query DeploymentStartupDiagnosisQuery(
        $deploymentId: ID!
        $revisionId: UUID!
        $revisionNumber: Int!
      ) {
        deployment(id: $deploymentId) {
          entityId
          currentRevisionId
          deployingRevisionId
          currentRevision {
            id
            fieldId
            revisionNumber
          }
          # The revision being started and the one before it.
          revisionHistory(
            filter: { revisionNumber: { lessThanOrEqual: $revisionNumber } }
            orderBy: [{ field: REVISION_NUMBER, direction: DESC }]
            limit: 2
            offset: 0
          ) {
            edges {
              node {
                id
                fieldId
                revisionNumber
                ...DeploymentAddRevisionModal_revisionSource
              }
            }
          }
          replicas(
            filter: { revisionId: { equals: $revisionId } }
            orderBy: [{ field: CREATED_AT, direction: DESC }]
            limit: 1
            offset: 0
          ) {
            edges {
              node {
                id
                fieldId
                status
                sessionV2 {
                  id
                  entityId
                  # Deprecated, but the log API finds a session by its owner's key.
                  metadata {
                    accessKey
                  }
                  lifecycle {
                    status
                  }
                }
              }
            }
          }
        }
      }
    `,
    {
      deploymentId,
      revisionId: revision.fieldId,
      revisionNumber: revision.revisionNumber,
    },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );

  const revisions =
    deployment?.revisionHistory?.edges.map((edge) => edge.node) ?? [];
  const startingRevision = revisions.find(
    (node) => node.revisionNumber === revision.revisionNumber,
  );
  // The revision to fall back to is one that became current: the current one
  // while another is starting, or the one before a current revision that
  // fails. A revision that never became current may be an earlier failed try.
  const currentRevision = deployment?.currentRevision;
  const previousRevision = !currentRevision
    ? undefined
    : currentRevision.fieldId === revision.fieldId
      ? revisions.find((node) => node.revisionNumber < revision.revisionNumber)
      : currentRevision;
  const isPreviousRevisionApplied =
    !!previousRevision &&
    (previousRevision.fieldId === deployment?.currentRevisionId ||
      previousRevision.fieldId === deployment?.deployingRevisionId);
  // A newer replica or session status, which a refresh brings, keeps the last
  // startup view on screen until that replica's history is loaded.
  const replica = useDeferredValue(deployment?.replicas?.edges[0]?.node);
  const session = replica?.sessionV2;
  const thingsToTry = (!!startingRevision || !!previousRevision) && (
    <>
      {startingRevision && (
        <ListItem
          label={t('deployment.startupDiagnosis.CheckRuntimeParameters')}
          description={
            <Text color="secondary">
              {t(
                'deployment.startupDiagnosis.CheckRuntimeParametersDescription',
                { revisionNumber: revision.revisionNumber },
              )}
            </Text>
          }
          endContent={
            <Button
              size="sm"
              label={t('deployment.startupDiagnosis.EditParameters')}
              isDisabled={!!addRevisionDisabledReason}
              tooltip={addRevisionDisabledReason}
              // The modal suspends on its preloaded preset count (ADR 0053).
              clickAction={async () =>
                onAddRevisionFrom(startingRevision, 'modelAndRuntime')
              }
            />
          }
        />
      )}
      {startingRevision && (
        // TODO(needs-backend): free capacity of the revision's resource group (#12030)
        <ListItem
          label={t('deployment.startupDiagnosis.CheckResources')}
          description={
            <Text color="secondary">
              {t('deployment.startupDiagnosis.CheckResourcesDescription', {
                revisionNumber: revision.revisionNumber,
              })}
            </Text>
          }
          endContent={
            <Button
              size="sm"
              label={t('deployment.startupDiagnosis.EditResources')}
              isDisabled={!!addRevisionDisabledReason}
              tooltip={addRevisionDisabledReason}
              // The modal suspends on its preloaded preset count (ADR 0053).
              clickAction={async () =>
                onAddRevisionFrom(startingRevision, 'environmentAndResources')
              }
            />
          }
        />
      )}
      {previousRevision && !isPreviousRevisionApplied && (
        // TODO(needs-backend): when the previous revision last served healthy replicas (#12030)
        <ListItem
          label={t('deployment.startupDiagnosis.GoBackToRevision', {
            revisionNumber: previousRevision.revisionNumber,
          })}
          description={
            <Text color="secondary">
              {t('deployment.startupDiagnosis.GoBackToRevisionDescription', {
                failedRevisionNumber: revision.revisionNumber,
              })}
            </Text>
          }
          endContent={
            <BAIPopconfirm
              title={t('deployment.ApplyRevision')}
              description={t('deployment.ApplyConfirm', {
                revisionNumber: previousRevision.revisionNumber,
              })}
              okText={t('deployment.Apply')}
              cancelText={t('button.Cancel')}
              isDanger
              onConfirm={async () => {
                if (
                  deployment &&
                  (await activateRevision(
                    deployment.entityId,
                    previousRevision,
                  ))
                ) {
                  onRevisionApplied();
                }
              }}
            >
              <Button
                size="sm"
                variant="primary"
                label={t('deployment.startupDiagnosis.ApplyRevisionNumber', {
                  revisionNumber: previousRevision.revisionNumber,
                })}
              />
            </BAIPopconfirm>
          }
        />
      )}
      {isPreviousRevisionApplied && (
        <ListItem
          label={t('deployment.startupDiagnosis.ApplyAnotherRevision')}
          description={
            <Text color="secondary">
              {t(
                'deployment.startupDiagnosis.ApplyAnotherRevisionDescription',
                { revisionNumber: previousRevision.revisionNumber },
              )}
            </Text>
          }
          endContent={
            <Button
              size="sm"
              label={t('deployment.startupDiagnosis.OpenRevisionHistory')}
              onClick={onOpenRevisionHistory}
            />
          }
        />
      )}
    </>
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="lg">
      {replica ? (
        <Suspense fallback={<BAISkeleton rows={4} />}>
          <DeploymentReplicaStartup
            routeId={replica.fieldId}
            replicaStatus={replica.status}
            session={
              session
                ? {
                    entityId: session.entityId,
                    ownerAccessKey: session.metadata.accessKey,
                    status: session.lifecycle.status,
                  }
                : null
            }
            revisionNumber={revision.revisionNumber}
            fetchKey={fetchKey}
            logFetchKey={logFetchKey}
            thingsToTry={thingsToTry}
            onEditSettings={
              startingRevision
                ? () => onAddRevisionFrom(startingRevision)
                : undefined
            }
            editSettingsDisabledReason={addRevisionDisabledReason}
          />
        </Suspense>
      ) : (
        <>
          <BAIFlex direction="column" align="stretch" gap="xs">
            <Heading level={5}>
              {t('deployment.startupDiagnosis.RevisionHasNoRunningReplica', {
                revisionNumber: revision.revisionNumber,
              })}
            </Heading>
            <Text color="secondary">
              {t('deployment.startupDiagnosis.NoReplicaYet')}
            </Text>
          </BAIFlex>
          {thingsToTry && (
            <BAIFlex direction="column" align="stretch" gap="xs">
              <Heading level={6} xstyle={styles.sectionTitle}>
                {t('deployment.startupDiagnosis.ThingsToTry')}
              </Heading>
              <List hasDividers density="compact" edge="flush">
                {thingsToTry}
              </List>
            </BAIFlex>
          )}
        </>
      )}
    </BAIFlex>
  );
};

export default DeploymentStartupDiagnosis;
