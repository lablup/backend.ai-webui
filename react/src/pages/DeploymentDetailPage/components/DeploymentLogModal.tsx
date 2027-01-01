/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentLogModal_deployment$key } from '../../../__generated__/DeploymentLogModal_deployment.graphql';
import LogViewerModal from '../../../components/ComputeSessionNodeItems/LogViewerModal';
import { useDeploymentLogReplicas } from '../hooks/useDeploymentLogReplicas';
import { Text } from '@lablup/ui-common/Text';
import { BAIModalProps, BAISelect } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

// No session id is this.
const ALL_REPLICAS = 'all';

export interface DeploymentLogModalProps extends BAIModalProps {
  deploymentFrgmt: DeploymentLogModal_deployment$key;
}

/** The logs of every replica of a deployment, or of the one picked. */
const DeploymentLogModal: React.FC<DeploymentLogModalProps> = ({
  deploymentFrgmt,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment DeploymentLogModal_deployment on Deployment {
        entityId
        name
        terminatedAt
      }
    `,
    deploymentFrgmt,
  );
  const [selected, setSelected] = useState(ALL_REPLICAS);
  const [lineSessionIds, setLineSessionIds] = useState<Array<string>>([]);
  const { replicas, labelOf, reload } = useDeploymentLogReplicas(
    deployment.entityId,
    lineSessionIds,
  );

  const scope = { deploymentId: deployment.entityId };
  const kernelIds = _.find(replicas, { sessionId: selected })?.kernelIds;
  // Without kernel ids the server reads every replica, so a replica with no
  // kernel reads nothing.
  const source = !modalProps.open
    ? null
    : selected === ALL_REPLICAS
      ? { scope }
      : kernelIds?.length
        ? { scope, kernelIds }
        : null;

  return (
    <LogViewerModal
      {...modalProps}
      titleContent={<Text maxLines={1}>{deployment.name}</Text>}
      selector={
        <BAISelect
          aria-label={t('deployment.Replica')}
          value={selected}
          onChange={setSelected}
          options={[
            { label: t('deployment.AllReplicas'), value: ALL_REPLICAS },
            ...replicas.map((replica) => ({
              label: replica.label,
              value: replica.sessionId,
            })),
          ]}
        />
      }
      source={source}
      endedAt={deployment.terminatedAt}
      lineLabel={(line) => labelOf(line.sessionId)}
      onLinesRead={(lines) =>
        setLineSessionIds(_.uniq(lines.map((line) => line.sessionId)))
      }
      fileName={`${deployment.name}-logs-${selected}`}
      onRefresh={() =>
        void reload(selected === ALL_REPLICAS ? undefined : selected)
      }
      noPermissionDescription={t('deployment.NoPermissionToReadLogs')}
      noSourceDescription={
        selected === ALL_REPLICAS
          ? undefined
          : t('deployment.ReplicaHasNoContainerLogs')
      }
      notice={
        <Text color="secondary" size="sm">
          {t('deployment.MigratedReplicaLogsHint')}
        </Text>
      }
    />
  );
};

export default DeploymentLogModal;
