/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddButtonPermissionQuery } from '../../../__generated__/DeploymentAddressAddButtonPermissionQuery.graphql';
import type { DeploymentAddressAddButtonQuery } from '../../../__generated__/DeploymentAddressAddButtonQuery.graphql';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import DeploymentAddressAddModal from './DeploymentAddressAddModal';
import {
  BAIButton,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { sortBy, uniqBy } from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

export const deploymentAddressAddButtonQuery = graphql`
  query DeploymentAddressAddButtonQuery($deploymentId: UUID!) {
    deployment(id: $deploymentId) {
      projectId
      state
      desiredState
      # The apps are known by their addresses; 100 is the largest page.
      ingressFrontends(limit: 100) {
        items {
          ingressId
          targetPort
        }
      }
    }
  }
`;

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

  const { deployment } = useLazyLoadQuery<DeploymentAddressAddButtonQuery>(
    deploymentAddressAddButtonQuery,
    { deploymentId },
    { fetchPolicy: 'store-and-network' },
  );
  // Sorted, so that a new address does not change the permission query.
  const apps = sortBy(
    uniqBy(deployment?.ingressFrontends.items ?? [], 'ingressId'),
    ['targetPort', 'ingressId'],
  );
  const { myHeldPermissions } =
    useLazyLoadQuery<DeploymentAddressAddButtonPermissionQuery>(
      graphql`
        query DeploymentAddressAddButtonPermissionQuery(
          $items: [HeldPermissionQueryInput!]!
          $hasApps: Boolean!
        ) {
          # The server's own decision for adding an address to each app.
          myHeldPermissions(input: { items: $items }) @include(if: $hasApps) {
            items {
              permissions
            }
          }
        }
      `,
      {
        items: apps.map(({ ingressId }) => ({
          scopeType: 'ingress',
          scopeId: ingressId,
          entityType: 'ingress',
        })),
        hasApps: apps.length > 0,
      },
      { fetchPolicy: 'store-and-network' },
    );

  // The answers are in the order of the items asked.
  const allowedApps = apps.filter((_app, index) =>
    myHeldPermissions?.items[index]?.permissions.includes('UPDATE'),
  );
  if (!deployment || (apps.length && !allowedApps.length)) return null;

  const disabledReason =
    isDeploymentInStoppedCategory(deployment.state) ||
    isDeploymentTerminationRequested(deployment)
      ? t('deployment.DeploymentStopped')
      : !apps.length
        ? t('appAddress.NoAppToAddTo')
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
          projectId={deployment.projectId}
          apps={allowedApps}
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
