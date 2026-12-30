/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddButtonQuery } from '../../../__generated__/DeploymentAddressAddButtonQuery.graphql';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import DeploymentAddressAddModal from './DeploymentAddressAddModal';
import {
  BAIButton,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { compact, uniqBy } from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface DeploymentAddressAddButtonProps {
  deploymentId: string;
  onAdded: () => void;
}

const DeploymentAddressAddButton: React.FC<DeploymentAddressAddButtonProps> = ({
  deploymentId,
  onAdded,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isAdding, { toggle: toggleAdd }] = useToggle(false);

  const { deployment, myHeldPermissions } =
    useLazyLoadQuery<DeploymentAddressAddButtonQuery>(
      graphql`
        query DeploymentAddressAddButtonQuery($deploymentId: UUID!) {
          deployment(id: $deploymentId) {
            projectId
            state
            desiredState
            currentRevision {
              id
              ports {
                port
                protocol
              }
            }
            targetRevision {
              id
              ports {
                port
                protocol
              }
            }
          }
          # The server's own decision for a change of the deployment.
          myHeldPermissions(
            input: {
              items: [
                {
                  scopeType: "deployment"
                  scopeId: $deploymentId
                  entityType: "deployment"
                }
              ]
            }
          ) {
            items {
              permissions
            }
          }
        }
      `,
      { deploymentId },
      { fetchPolicy: 'store-and-network' },
    );

  if (
    !deployment ||
    !myHeldPermissions?.items[0]?.permissions.includes('UPDATE')
  ) {
    return null;
  }

  // The server takes an HTTP port that the current and the target revision both
  // have (`CheckFrontendPort`); `PREOPEN` counts as HTTP.
  const revisions = uniqBy(
    compact([deployment.currentRevision, deployment.targetRevision]),
    'id',
  );
  const ports = (revisions[0]?.ports ?? []).filter(({ port }) =>
    revisions.every((revision) =>
      revision.ports.some(
        (other) =>
          other.port === port &&
          (other.protocol === 'HTTP' || other.protocol === 'PREOPEN'),
      ),
    ),
  );
  const disabledReason =
    isDeploymentInStoppedCategory(deployment.state) ||
    isDeploymentTerminationRequested(deployment)
      ? t('deployment.DeploymentStopped')
      : !revisions.length
        ? t('appAddress.NoActiveRevision')
        : !ports.length
          ? t('appAddress.NoHttpPort')
          : undefined;

  return (
    <>
      <BAIButton
        type="primary"
        icon={<PlusIcon />}
        disabled={!!disabledReason}
        title={disabledReason}
        onClick={toggleAdd}
      >
        {t('appAddress.AddAddress')}
      </BAIButton>
      <BAIUnmountAfterClose>
        <DeploymentAddressAddModal
          open={isAdding}
          deploymentId={deploymentId}
          projectId={deployment.projectId}
          ports={ports}
          onRequestClose={(success) => {
            toggleAdd();
            if (success) onAdded();
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DeploymentAddressAddButton;
