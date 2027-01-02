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

// No replica id is this.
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
  const [lineReplicaIds, setLineReplicaIds] = useState<Array<string>>([]);
  const { replicas, labelOf, reload } = useDeploymentLogReplicas(
    deployment.entityId,
    lineReplicaIds,
  );

  const scope = { deploymentId: deployment.entityId };
  const source = !modalProps.open
    ? null
    : selected === ALL_REPLICAS
      ? { scope }
      : { scope, replicaIds: [selected] };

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
              value: replica.replicaId,
            })),
          ]}
        />
      }
      source={source}
      endedAt={deployment.terminatedAt}
      lineLabel={(line) =>
        line.replicaId
          ? labelOf(line.replicaId, line.sessionId)
          : t('deployment.UnknownReplica')
      }
      onLinesRead={(lines) =>
        setLineReplicaIds(
          _.uniq(_.compact(lines.map((line) => line.replicaId))),
        )
      }
      fileName={`${deployment.name}-logs-${selected}`}
      onRefresh={() => void reload()}
      noPermissionDescription={t('deployment.NoPermissionToReadLogs')}
      notice={
        <Text color="secondary" size="sm">
          {t('deployment.MigratedReplicaLogsHint')}
        </Text>
      }
    />
  );
};

export default DeploymentLogModal;
