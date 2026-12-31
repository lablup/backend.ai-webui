/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddButtonPermissionQuery } from '../../../__generated__/DeploymentAddressAddButtonPermissionQuery.graphql';
import type { DeploymentAddressAddButtonQuery } from '../../../__generated__/DeploymentAddressAddButtonQuery.graphql';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import DeploymentAddressAddModal, {
  type DeploymentPortTarget,
} from './DeploymentAddressAddModal';
import {
  BAIButton,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { compact, sortBy, uniqBy } from 'lodash-es';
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
      # An app per port stays under 100, the largest page.
      ingresses(limit: 100) {
        items {
          entityId
          targetPort
        }
      }
      # The search leaves out the apps the caller may not read.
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
  /** Reads the apps again. */
  onAppTaken: () => void;
}

const DeploymentAddressAddButton: React.FC<DeploymentAddressAddButtonProps> = ({
  deploymentId,
  onAdded,
  onAppTaken,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isAdding, { toggle: toggleAdd }] = useToggle(false);
  // What the dialog opened with; a later read does not change it.
  const [opened, setOpened] = useState<{
    projectId: string;
    ports: ReadonlyArray<DeploymentPortTarget>;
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
    uniqBy(
      [
        ...(deployment?.ingresses.items ?? []).map(
          ({ entityId, targetPort }) => ({ ingressId: entityId, targetPort }),
        ),
        ...(deployment?.ingressFrontends.items ?? []),
      ],
      'ingressId',
    ),
    ['targetPort', 'ingressId'],
  );
  // The apps first, then the deployment and the ingresses of its project.
  const { myHeldPermissions } =
    useLazyLoadQuery<DeploymentAddressAddButtonPermissionQuery>(
      graphql`
        query DeploymentAddressAddButtonPermissionQuery(
          $items: [HeldPermissionQueryInput!]!
          $hasDeployment: Boolean!
        ) {
          # The server's own decision for adding an address to each port.
          myHeldPermissions(input: { items: $items })
            @include(if: $hasDeployment) {
            items {
              permissions
            }
          }
        }
      `,
      {
        items: deployment
          ? [
              ...apps.map(({ ingressId }) => ({
                scopeType: 'ingress',
                scopeId: ingressId,
                entityType: 'ingress',
              })),
              {
                scopeType: 'deployment',
                scopeId: deploymentId,
                entityType: 'deployment',
              },
              {
                scopeType: 'project',
                scopeId: deployment.projectId,
                entityType: 'ingress',
              },
            ]
          : [],
        hasDeployment: !!deployment,
      },
      { fetchPolicy: 'store-and-network' },
    );

  // The answers are in the order of the items asked.
  const holds = (index: number, permission: 'CREATE' | 'UPDATE') =>
    !!myHeldPermissions?.items[index]?.permissions.includes(permission);
  const canCreateApp =
    holds(apps.length, 'UPDATE') && holds(apps.length + 1, 'CREATE');

  // The server takes an HTTP port that the current and the target revision both
  // have; `PREOPEN` counts as HTTP.
  const revisions = uniqBy(
    compact([deployment?.currentRevision, deployment?.targetRevision]),
    'id',
  );
  const httpPorts = (revisions[0]?.ports ?? []).filter(({ port }) =>
    revisions.every((revision) =>
      revision.ports.some(
        (other) =>
          other.port === port &&
          (other.protocol === 'HTTP' || other.protocol === 'PREOPEN'),
      ),
    ),
  );
  // An app without a target port is that of the first port of either revision,
  // as the server's `otherPortForms` has it.
  const firstPorts = revisions.map((revision) => revision.ports[0]?.port);
  const ports = httpPorts.map(({ port, protocol }) => {
    let index = apps.findIndex((app) => app.targetPort === port);
    if (index < 0 && firstPorts.includes(port)) {
      index = apps.findIndex((app) => app.targetPort == null);
    }
    const ingressId = apps[index]?.ingressId;
    const blockedReason = ingressId
      ? holds(index, 'UPDATE')
        ? undefined
        : t('appAddress.NoAppUpdatePermission')
      : canCreateApp
        ? undefined
        : t('appAddress.NoAppCreatePermission');
    return { port, protocol, ingressId, blockedReason };
  });
  const isHidden =
    !deployment ||
    (ports.length
      ? ports.every(({ blockedReason }) => blockedReason)
      : !canCreateApp && !apps.some((_app, index) => holds(index, 'UPDATE')));
  // An open dialog stays, with what is typed in it.
  if (isHidden && !isAdding) return null;

  const disabledReason =
    isDeploymentInStoppedCategory(deployment?.state) ||
    isDeploymentTerminationRequested(deployment)
      ? t('deployment.DeploymentStopped')
      : !revisions.length
        ? t('appAddress.NoActiveRevision')
        : !ports.length
          ? t('appAddress.NoHttpPort')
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
              ports,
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
            deploymentId={deploymentId}
            projectId={opened.projectId}
            // Only an app found since is taken from a later read.
            ports={opened.ports.map((target) =>
              target.ingressId
                ? target
                : (ports.find(
                    (latest) => latest.port === target.port && latest.ingressId,
                  ) ?? target),
            )}
            onAppTaken={onAppTaken}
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
