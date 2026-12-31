/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressActionsQuery } from '../../../__generated__/AppAddressActionsQuery.graphql';
import type { AppAddressActions_frontend$key } from '../../../__generated__/AppAddressActions_frontend.graphql';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import { useProjectPath } from '../../../hooks/useRouteScope';
import AppAddressMoveModal from './AppAddressMoveModal';
import AppAddressReleaseModal from './AppAddressReleaseModal';
import AppAddressSettingModal from './AppAddressSettingModal';
import {
  BAIButton,
  BAIFlex,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { ArrowLeftRightIcon, PencilIcon, Trash2 } from 'lucide-react';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface AppAddressActionsProps {
  /** A deployment's address; a session's one does not change here. */
  frontendFrgmt: AppAddressActions_frontend$key;
  onUpdated: () => void;
  /** `returnPath` is where to go once the address is gone. */
  onReleased: (returnPath: string) => void;
}

const AppAddressActions: React.FC<AppAddressActionsProps> = ({
  frontendFrgmt,
  onUpdated,
  onReleased,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const [isEditing, { toggle: toggleEdit }] = useToggle(false);
  const [isMoving, { toggle: toggleMove }] = useToggle(false);
  const [isReleasing, { toggle: toggleRelease }] = useToggle(false);

  const frontend = useFragment(
    graphql`
      fragment AppAddressActions_frontend on IngressFrontend {
        entityId
        ingressId
        ingressGatewayGroupId
        state
        ...AppAddressSettingModal_frontend
        ...AppAddressMoveModal_frontend
        ...AppAddressReleaseModal_frontend
      }
    `,
    frontendFrgmt,
  );
  // Deferred, so that reading a new group hides no button.
  const groupId = useDeferredValue(frontend.ingressGatewayGroupId);

  const { ingressGatewayGroup, deployment, myHeldPermissions } =
    useLazyLoadQuery<AppAddressActionsQuery>(
      graphql`
        query AppAddressActionsQuery(
          $entityId: UUID!
          $ingressId: UUID!
          $groupId: UUID!
        ) {
          ingressGatewayGroup(id: $groupId) @catch(to: NULL) {
            ...AppAddressSettingModal_group
          }
          deployment(id: $entityId) @catch(to: NULL) {
            projectId
            state
            desiredState
          }
          # The server's own decision for a change of the frontend.
          myHeldPermissions(
            input: {
              items: [
                {
                  scopeType: "ingress"
                  scopeId: $ingressId
                  entityType: "ingress"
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
      {
        entityId: frontend.entityId,
        ingressId: frontend.ingressId,
        groupId,
      },
      { fetchPolicy: 'store-and-network' },
    );

  const canManage =
    !!myHeldPermissions?.items[0]?.permissions.includes('UPDATE');
  const isLocked =
    frontend.state === 'RELEASING' ||
    isDeploymentInStoppedCategory(deployment?.state) ||
    isDeploymentTerminationRequested(deployment);

  if (!canManage) return null;

  return (
    <>
      <BAIFlex gap="xs">
        <BAIButton
          icon={<PencilIcon />}
          disabled={isLocked}
          onClick={toggleEdit}
        >
          {t('button.Edit')}
        </BAIButton>
        {/* The groups to offer are those of the deployment's project. */}
        <BAIButton
          icon={<ArrowLeftRightIcon />}
          disabled={isLocked || !deployment}
          title={deployment ? undefined : t('appAddress.MoveNeedsDeployment')}
          onClick={toggleMove}
        >
          {t('appAddress.Move')}
        </BAIButton>
        <BAIButton
          danger
          icon={<Trash2 />}
          disabled={isLocked}
          onClick={toggleRelease}
        >
          {t('appAddress.Release')}
        </BAIButton>
      </BAIFlex>
      <BAIUnmountAfterClose>
        <AppAddressSettingModal
          open={isEditing}
          frontendFrgmt={frontend}
          // Not the group before, while the new one is read.
          ingressGatewayGroupFrgmt={
            groupId === frontend.ingressGatewayGroupId
              ? ingressGatewayGroup
              : null
          }
          onRequestClose={(success) => {
            toggleEdit();
            if (success) onUpdated();
          }}
        />
      </BAIUnmountAfterClose>
      {deployment ? (
        <BAIUnmountAfterClose>
          <AppAddressMoveModal
            open={isMoving}
            frontendFrgmt={frontend}
            projectId={deployment.projectId}
            onRequestClose={(success) => {
              toggleMove();
              if (success) onUpdated();
            }}
          />
        </BAIUnmountAfterClose>
      ) : null}
      <BAIUnmountAfterClose>
        <AppAddressReleaseModal
          open={isReleasing}
          frontendFrgmt={frontend}
          onRequestClose={toggleRelease}
          onReleased={() => {
            toggleRelease();
            // A caller who cannot read the deployment goes to the list.
            onReleased(
              buildProjectPath(
                deployment
                  ? `deployments/${frontend.entityId}`
                  : 'app-addresses',
              ),
            );
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default AppAddressActions;
