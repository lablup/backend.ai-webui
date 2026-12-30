/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddButtonPermissionQuery } from '../../../__generated__/DeploymentAddressAddButtonPermissionQuery.graphql';
import type { DeploymentAddressAddButtonQuery } from '../../../__generated__/DeploymentAddressAddButtonQuery.graphql';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import DeploymentAddressAddModal, {
  type DeploymentApp,
} from './DeploymentAddressAddModal';
import {
  BAIButton,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { sortBy, uniqBy } from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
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
  // What the dialog opened with; a later read does not change it.
  const [opened, setOpened] = useState<{
    projectId: string;
    apps: ReadonlyArray<DeploymentApp>;
  } | null>(null);

  const { deployment: latestDeployment } =
    useLazyLoadQuery<DeploymentAddressAddButtonQuery>(
      deploymentAddressAddButtonQuery,
      { deploymentId },
      { fetchPolicy: 'store-and-network' },
    );
  // Deferred, so that reading the permissions of new apps hides nothing.
  const deployment = useDeferredValue(latestDeployment);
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
  const isHidden = !deployment || (apps.length > 0 && allowedApps.length === 0);
  // An open dialog stays, with what is typed in it.
  if (isHidden && !isAdding) return null;

  const disabledReason =
    isDeploymentInStoppedCategory(deployment?.state) ||
    isDeploymentTerminationRequested(deployment)
      ? t('deployment.DeploymentStopped')
      : !apps.length
        ? t('appAddress.NoAppToAddTo')
        : undefined;

  return (
    <>
      {isHidden ? null : (
        <BAIButton
          type="primary"
          icon={<PlusIcon />}
          disabled={!!disabledReason}
          title={disabledReason}
          onClick={() => {
            setOpened({
              projectId: deployment.projectId,
              apps: allowedApps,
            });
            toggleAdd();
          }}
        >
          {t('appAddress.AddAddress')}
        </BAIButton>
      )}
      {opened ? (
        <BAIUnmountAfterClose>
          <DeploymentAddressAddModal
            open={isAdding}
            projectId={opened.projectId}
            apps={opened.apps}
            onRequestClose={(success) => {
              toggleAdd();
              if (success) onAdded();
            }}
          />
        </BAIUnmountAfterClose>
      ) : null}
    </>
  );
};

export default DeploymentAddressAddButton;
