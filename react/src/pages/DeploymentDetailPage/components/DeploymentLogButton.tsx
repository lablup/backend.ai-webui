/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentLogButton_deployment$key } from '../../../__generated__/DeploymentLogButton_deployment.graphql';
import ContainerLogModalWithLazyQueryLoader from '../../../components/ComputeSessionNodeItems/ContainerLogModalWithLazyQueryLoader';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { BAIButton, filterOutNullAndUndefined } from 'backend.ai-ui';
import { ScrollText } from 'lucide-react';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/**
 * Opens the container log of a running replica: at once when there is one, from
 * a menu of the replicas when there are more, and disabled when there is none.
 */
const DeploymentLogButton: React.FC<{
  deploymentFrgmt: DeploymentLogButton_deployment$key;
}> = ({ deploymentFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const [sessionId, setSessionId] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const deployment = useFragment(
    graphql`
      fragment DeploymentLogButton_deployment on Deployment {
        logReplicas: replicas(
          filter: { state: { equals: RUNNING } }
          orderBy: [{ createdAt: DESC }]
          limit: 100
        ) {
          items {
            session {
              entityId
              name
            }
          }
        }
      }
    `,
    deploymentFrgmt,
  );
  const sessions = filterOutNullAndUndefined(
    deployment.logReplicas.items.map((replica) => replica.session),
  );
  const openLog = (id: string) => startTransition(() => setSessionId(id));
  const icon = <ScrollText size="1em" />;

  return (
    <>
      {sessions.length > 1 ? (
        <DropdownMenu
          button={{ label: t('deployment.ViewLogs'), icon }}
          items={sessions.map((session) => ({
            label: session.name ?? session.entityId,
            onClick: () => openLog(session.entityId),
          }))}
        />
      ) : (
        <BAIButton
          icon={icon}
          loading={isPending}
          disabled={sessions.length === 0}
          title={
            sessions.length === 0
              ? t('deployment.NoRunningReplicasForLogs')
              : undefined
          }
          onClick={() => openLog(sessions[0].entityId)}
        >
          {t('deployment.ViewLogs')}
        </BAIButton>
      )}
      <Suspense fallback={null}>
        <ContainerLogModalWithLazyQueryLoader
          sessionId={sessionId}
          open={!!sessionId}
          loading={isPending}
          onRequestClose={() => setSessionId(undefined)}
        />
      </Suspense>
    </>
  );
};

export default DeploymentLogButton;
