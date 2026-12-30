/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentReplicaStartupQuery } from '../../../__generated__/DeploymentReplicaStartupQuery.graphql';
import ContainerLogModalWithLazyQueryLoader from '../../../components/ComputeSessionNodeItems/ContainerLogModalWithLazyQueryLoader';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { matchStartupHints, type StartupHintId } from '../helper/startupHints';
import {
  diagnoseReplicaStartup,
  STARTUP_STAGES,
  type StartupStage,
  type StartupStageState,
} from '../helper/startupStages';
import { startupLogTailQueryOptions } from '../hooks/startupLogTailQuery';
import DeploymentStartupLogTail from './DeploymentStartupLogTail';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { Code } from '@lablup/ui-common/Code';
import { Heading } from '@lablup/ui-common/Heading';
import { List, ListItem } from '@lablup/ui-common/List';
import { Step, Stepper } from '@lablup/ui-common/Stepper';
import { Text } from '@lablup/ui-common/Text';
import { typeScaleVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  badgeVariantForStatus,
  BAIAlert,
  BAIFlex,
  BAIIntervalView,
  BAISkeleton,
  INITIAL_FETCH_KEY,
  toGlobalId,
  useTanQuery,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const HISTORY_LIMIT = 100;

// A relative time ("3 minutes ago") is worked out again this often.
const RELATIVE_TIME_TICK_MS = 30_000;

// The theme's level 6 heading is 10px; a sub-section title takes the label size.
const styles = stylex.create({
  sectionTitle: {
    fontSize: typeScaleVars['--text-label-size'],
    lineHeight: typeScaleVars['--text-label-leading'],
  },
});

interface DeploymentReplicaStartupProps {
  /** Replica (route) UUID. */
  routeId: string;
  replicaStatus: string;
  session: { entityId: string; ownerAccessKey: string; status: string } | null;
  revisionNumber: number;
  fetchKey: string;
  logFetchKey: string;
  /** The revision-level entries of "Things to try", listed after the hints. */
  thingsToTry?: React.ReactNode;
  /** Opens the settings editor on the revision; absent when there is none. */
  onEditSettings?: () => void;
  editSettingsDisabledReason?: string;
}

/**
 * How far the newest replica of a revision got through startup, what the
 * history recorded about the stage it stopped in, its last log lines once the
 * user loads them, and what to try.
 */
const DeploymentReplicaStartup: React.FC<DeploymentReplicaStartupProps> = ({
  routeId,
  replicaStatus,
  session,
  revisionNumber,
  fetchKey,
  logFetchKey,
  thingsToTry,
  onEditSettings,
  editSettingsDisabledReason,
}) => {
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const [logSessionId, setLogSessionId] = useState<string | null>(null);
  const [isPendingLogOpen, startLogOpenTransition] = useTransition();
  // The log API sends the whole log, tens of MB for a model server, so the
  // tail loads only for the session the user asked it for.
  const [tailSessionId, setTailSessionId] = useState<string | null>(null);

  const histories = useLazyLoadQuery<DeploymentReplicaStartupQuery>(
    graphql`
      query DeploymentReplicaStartupQuery(
        $routeId: UUID!
        $sessionId: UUID!
        $hasSession: Boolean!
        $limit: Int!
      ) {
        routeScopedSchedulingHistories(
          scope: { routeId: $routeId }
          orderBy: [{ field: CREATED_AT, direction: DESC }]
          limit: $limit
          offset: 0
        ) {
          edges {
            node {
              id
              fromStatus
              toStatus
              result
              message
              errorCode
              attempts
              createdAt
              updatedAt
            }
          }
        }
        sessionScopedSchedulingHistories(
          scope: { sessionId: $sessionId }
          orderBy: [{ field: CREATED_AT, direction: DESC }]
          limit: $limit
          offset: 0
        ) @include(if: $hasSession) {
          edges {
            node {
              id
              fromStatus
              toStatus
              result
              message
              errorCode
              attempts
              createdAt
              updatedAt
            }
          }
        }
      }
    `,
    {
      routeId,
      // GraphQL requires the variable even where its field is skipped.
      sessionId: session?.entityId ?? routeId,
      hasSession: !!session,
      limit: HISTORY_LIMIT,
    },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );

  const { outcome, stages, detail } = diagnoseReplicaStartup({
    replicaStatus,
    sessionStatus: session?.status ?? null,
    sessionHistory:
      histories.sessionScopedSchedulingHistories?.edges.map(
        (edge) => edge.node,
      ) ?? [],
    routeHistory:
      histories.routeScopedSchedulingHistories?.edges.map(
        (edge) => edge.node,
      ) ?? [],
  });
  const firstUnfinished = stages
    ? STARTUP_STAGES.findIndex((stage) => stages[stage] !== 'done')
    : 0;
  const activeStep =
    firstUnfinished === -1 ? STARTUP_STAGES.length : firstUnfinished;
  const hasContainer = !!session && stages?.container !== 'waiting';
  const isTailRequested = hasContainer && tailSessionId === session.entityId;
  // Reads what the tail below loaded, without fetching on its own.
  const { data: logTail } = useTanQuery({
    ...startupLogTailQueryOptions(baiClient, {
      sessionId: session?.entityId ?? '',
      ownerAccessKey: session?.ownerAccessKey ?? '',
      fetchKey: logFetchKey,
    }),
    enabled: false,
  });
  const hints =
    outcome === 'running'
      ? []
      : matchStartupHints({
          lines:
            isTailRequested && logTail && 'lines' in logTail
              ? logTail.lines
              : [],
          message: detail?.message,
          errorCode: detail?.errorCode,
        });

  const stageLabels: Record<StartupStage, string> = {
    allocation: t('deployment.startupDiagnosis.StageAllocation'),
    image: t('deployment.startupDiagnosis.StageImage'),
    container: t('deployment.startupDiagnosis.StageContainer'),
    healthCheck: t('deployment.startupDiagnosis.StageHealthCheck'),
  };
  const stateLabels: Record<StartupStageState, string> = {
    done: t('deployment.startupDiagnosis.StateDone'),
    failed: t('deployment.startupDiagnosis.StateFailed'),
    inProgress: t('general.InProgress'),
    waiting: t('deployment.startupDiagnosis.StateWaiting'),
  };
  const stoppedStage = STARTUP_STAGES.find(
    (stage) => stages?.[stage] === 'failed' || stages?.[stage] === 'inProgress',
  );
  const hintTexts: Record<
    StartupHintId,
    { label: string; description: string }
  > = {
    gpuOutOfMemory: {
      label: t('deployment.startupDiagnosis.hint.GpuOutOfMemory'),
      description: t(
        'deployment.startupDiagnosis.hint.GpuOutOfMemoryDescription',
      ),
    },
    outOfMemory: {
      label: t('deployment.startupDiagnosis.hint.OutOfMemory'),
      description: t('deployment.startupDiagnosis.hint.OutOfMemoryDescription'),
    },
    portInUse: {
      label: t('deployment.startupDiagnosis.hint.PortInUse'),
      description: t('deployment.startupDiagnosis.hint.PortInUseDescription'),
    },
    fileNotFound: {
      label: t('deployment.startupDiagnosis.hint.FileNotFound'),
      description: t(
        'deployment.startupDiagnosis.hint.FileNotFoundDescription',
      ),
    },
    missingPackage: {
      label: t('deployment.startupDiagnosis.hint.MissingPackage'),
      description: t(
        'deployment.startupDiagnosis.hint.MissingPackageDescription',
      ),
    },
    invalidArguments: {
      label: t('deployment.startupDiagnosis.hint.InvalidArguments'),
      description: t(
        'deployment.startupDiagnosis.hint.InvalidArgumentsDescription',
      ),
    },
    huggingFaceAccess: {
      label: t('deployment.startupDiagnosis.hint.HuggingFaceAccess'),
      description: t(
        'deployment.startupDiagnosis.hint.HuggingFaceAccessDescription',
      ),
    },
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <Heading level={5}>
        {outcome === 'failed'
          ? t('deployment.startupDiagnosis.RevisionDidNotStart', {
              revisionNumber,
            })
          : outcome === 'starting'
            ? t('deployment.startupDiagnosis.RevisionIsStarting', {
                revisionNumber,
              })
            : outcome === 'running'
              ? t('deployment.startupDiagnosis.RevisionHasRunningReplica', {
                  revisionNumber,
                })
              : t('deployment.startupDiagnosis.RevisionHasNoRunningReplica', {
                  revisionNumber,
                })}
      </Heading>
      {/* TODO(needs-backend): image pull progress (#12030) */}
      {/* TODO(needs-backend): the container's exit code and how long it ran before exiting (#12030) */}
      {/* TODO(needs-backend): a container restart counter; every retry is a new replica today (#12030) */}
      {/* TODO(needs-backend): what the health check waits for (probe path, warm-up sub-status) (#12030) */}
      {stages ? (
        <Stepper
          activeStep={activeStep}
          label={t('deployment.startupDiagnosis.Title')}
        >
          {STARTUP_STAGES.map((stage, index) => {
            const state = stages[stage];
            return (
              <Step
                key={stage}
                step={index}
                label={stageLabels[stage]}
                status={
                  state === 'done'
                    ? 'success'
                    : state === 'failed'
                      ? 'error'
                      : state === 'inProgress'
                        ? 'accent'
                        : undefined
                }
                endContent={
                  <Badge
                    variant={badgeVariantForStatus('startupStage', state)}
                    label={stateLabels[state]}
                  />
                }
              />
            );
          })}
        </Stepper>
      ) : (
        <Text color="secondary">
          {t('deployment.startupDiagnosis.StopPointNotRecorded')}
        </Text>
      )}
      {detail && (
        <BAIAlert
          type={outcome === 'failed' ? 'error' : 'info'}
          showIcon
          // The card refreshes on a timer; the page banner already alerts.
          role="none"
          // A record without a message is named by the stage it stopped at.
          title={
            detail.message ||
            (stoppedStage && stages
              ? `${stageLabels[stoppedStage]}: ${stateLabels[stages[stoppedStage]]}`
              : undefined)
          }
          description={
            <BAIFlex gap="xs" align="center" wrap="wrap">
              {detail.errorCode && <Code>{detail.errorCode}</Code>}
              {detail.attempts > 1 && (
                <Text color="secondary">
                  {t('deployment.startupDiagnosis.Attempts', {
                    attempts: detail.attempts,
                  })}
                </Text>
              )}
              <Text color="secondary">
                <BAIIntervalView
                  callback={() =>
                    t('deployment.startupDiagnosis.LastRecorded', {
                      time: dayjs(detail.updatedAt).fromNow(),
                    })
                  }
                  delay={RELATIVE_TIME_TICK_MS}
                  triggerKey={detail.updatedAt}
                />
              </Text>
            </BAIFlex>
          }
        />
      )}
      <BAIFlex direction="column" align="stretch" gap="xs">
        <BAIFlex justify="between" align="center" gap="xs">
          <Heading level={6} xstyle={styles.sectionTitle}>
            {t('deployment.startupDiagnosis.LastLogLines')}
          </Heading>
          {hasContainer && (
            <Button
              variant="ghost"
              size="sm"
              label={t('deployment.startupDiagnosis.ViewFullLog')}
              onClick={() =>
                startLogOpenTransition(() => setLogSessionId(session.entityId))
              }
            />
          )}
        </BAIFlex>
        {!hasContainer ? (
          <Text color="secondary">
            {t('deployment.startupDiagnosis.NoContainerYet')}
          </Text>
        ) : isTailRequested ? (
          <Suspense fallback={<BAISkeleton rows={3} />}>
            <DeploymentStartupLogTail
              sessionId={session.entityId}
              ownerAccessKey={session.ownerAccessKey}
              fetchKey={logFetchKey}
            />
          </Suspense>
        ) : (
          <BAIFlex align="center" gap="sm" wrap="wrap">
            <Button
              size="sm"
              label={t('deployment.startupDiagnosis.LoadLastLogLines')}
              onClick={() => setTailSessionId(session.entityId)}
            />
            <Text color="secondary">
              {t('deployment.startupDiagnosis.LoadLastLogLinesNote')}
            </Text>
          </BAIFlex>
        )}
      </BAIFlex>
      {(hints.length > 0 || thingsToTry) && (
        <BAIFlex direction="column" align="stretch" gap="xs">
          <Heading level={6} xstyle={styles.sectionTitle}>
            {t('deployment.startupDiagnosis.ThingsToTry')}
          </Heading>
          <List hasDividers density="compact" edge="flush">
            {hints.map((hint) => (
              <ListItem
                key={hint}
                label={hintTexts[hint].label}
                description={
                  <Text color="secondary">{hintTexts[hint].description}</Text>
                }
                endContent={
                  onEditSettings && (
                    <Button
                      size="sm"
                      label={t('deployment.startupDiagnosis.EditSettings')}
                      isDisabled={!!editSettingsDisabledReason}
                      tooltip={editSettingsDisabledReason}
                      clickAction={async () => onEditSettings()}
                    />
                  )
                }
              />
            ))}
            {thingsToTry}
          </List>
        </BAIFlex>
      )}
      <Suspense fallback={null}>
        <ContainerLogModalWithLazyQueryLoader
          open={!!logSessionId || isPendingLogOpen}
          loading={isPendingLogOpen}
          sessionId={
            logSessionId
              ? toGlobalId('ComputeSessionNode', logSessionId)
              : undefined
          }
          onRequestClose={() => setLogSessionId(null)}
        />
      </Suspense>
    </BAIFlex>
  );
};

export default DeploymentReplicaStartup;
