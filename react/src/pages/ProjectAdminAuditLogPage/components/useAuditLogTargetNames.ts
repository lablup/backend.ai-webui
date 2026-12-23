/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useAuditLogTargetNamesQuery } from '../../../__generated__/useAuditLogTargetNamesQuery.graphql';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type AuditLogTargetKind = 'session' | 'vfolder' | 'deployment';

/** The kind of page a target of this entity type has, or null when it has none. */
export const auditLogTargetKind = (
  entityType?: string | null,
): AuditLogTargetKind | null => {
  switch (entityType) {
    case 'session':
    case 'vfolder':
    case 'deployment':
      return entityType;
    // A model deployment has the id of the deployment it owns.
    case 'model_deployment':
      return 'deployment';
    default:
      return null;
  }
};

/**
 * Names of the sessions, folders and deployments the rows point at, keyed by
 * UUID. A target the viewer cannot read, or a purged one, has no entry.
 * `projectId` null reads every project (superadmin).
 */
export const useAuditLogTargetNames = (
  targets: ReadonlyArray<{
    entityType?: string | null;
    entityId?: string | null;
  }>,
  projectId: string | null,
): Record<string, string> => {
  'use memo';
  const idsOf = (kind: AuditLogTargetKind) =>
    _.uniq(
      _.compact(
        targets.map((target) =>
          auditLogTargetKind(target.entityType) === kind
            ? target.entityId
            : null,
        ),
      ),
    ).sort();
  const ids = useDeferredValue(
    JSON.stringify([idsOf('session'), idsOf('vfolder'), idsOf('deployment')]),
  );
  const [sessionIds, vfolderIds, deploymentIds]: Array<Array<string>> =
    JSON.parse(ids);
  const isAll = projectId === null;
  const scope = { projectIds: projectId ? [projectId] : [] };
  const hasIds = !_.isEmpty([...sessionIds, ...vfolderIds, ...deploymentIds]);

  const data = useLazyLoadQuery<useAuditLogTargetNamesQuery>(
    graphql`
      query useAuditLogTargetNamesQuery(
        $sessionIds: [UUID!]!
        $vfolderIds: [UUID!]!
        $deploymentIds: [UUID!]!
        $sessionScope: SessionScope!
        $vfolderScope: VFolderScope!
        $deploymentScope: DeploymentScope!
        $readAllSessions: Boolean!
        $readAllVFolders: Boolean!
        $readAllDeployments: Boolean!
        $readProjectSessions: Boolean!
        $readProjectVFolders: Boolean!
        $readProjectDeployments: Boolean!
      ) {
        adminSessions(filter: { entityId: { in: $sessionIds } }, limit: 100)
          @include(if: $readAllSessions)
          @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
        adminVFolders(filter: { entityId: { in: $vfolderIds } }, limit: 100)
          @include(if: $readAllVFolders)
          @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
        adminDeployments(
          filter: { entityId: { in: $deploymentIds } }
          limit: 100
        ) @include(if: $readAllDeployments) @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
        scopedSessions(
          scope: $sessionScope
          filter: { entityId: { in: $sessionIds } }
          limit: 100
        ) @include(if: $readProjectSessions) @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
        scopedVFolders(
          scope: $vfolderScope
          filter: { entityId: { in: $vfolderIds } }
          limit: 100
        ) @include(if: $readProjectVFolders) @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
        scopedDeployments(
          scope: $deploymentScope
          filter: { entityId: { in: $deploymentIds } }
          limit: 100
        ) @include(if: $readProjectDeployments) @catch(to: NULL) {
          items {
            entityId
            name
          }
        }
      }
    `,
    {
      sessionIds,
      vfolderIds,
      deploymentIds,
      sessionScope: scope,
      vfolderScope: scope,
      deploymentScope: scope,
      readAllSessions: isAll && !_.isEmpty(sessionIds),
      readAllVFolders: isAll && !_.isEmpty(vfolderIds),
      readAllDeployments: isAll && !_.isEmpty(deploymentIds),
      readProjectSessions: !isAll && !_.isEmpty(sessionIds),
      readProjectVFolders: !isAll && !_.isEmpty(vfolderIds),
      readProjectDeployments: !isAll && !_.isEmpty(deploymentIds),
    },
    { fetchPolicy: hasIds ? 'store-or-network' : 'store-only' },
  );

  return _.fromPairs(
    [
      data.adminSessions,
      data.adminVFolders,
      data.adminDeployments,
      data.scopedSessions,
      data.scopedVFolders,
      data.scopedDeployments,
    ].flatMap((page) =>
      (page?.items ?? []).map((item) => [item.entityId, item.name]),
    ),
  );
};
