/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RolePresetPermissionTableAddMutation } from '../../../__generated__/RolePresetPermissionTableAddMutation.graphql';
import { RolePresetPermissionTableFragment$key } from '../../../__generated__/RolePresetPermissionTableFragment.graphql';
import { RolePresetPermissionTableQuery } from '../../../__generated__/RolePresetPermissionTableQuery.graphql';
import { RolePresetPermissionTableRemoveMutation } from '../../../__generated__/RolePresetPermissionTableRemoveMutation.graphql';
import RBACPermissionGrid, {
  PERMISSION_BULK_MAX_ITEMS,
  type RBACPermissionChanges,
  type RBACPermissionSaveFailure,
} from './RBACPermissionGrid';
import {
  INITIAL_FETCH_KEY,
  useBAILogger,
  useFetchKey,
  useMutationWithPromise,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue } from 'react';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface RolePresetPermissionTableProps {
  rolePresetFrgmt: RolePresetPermissionTableFragment$key;
}

/**
 * The Permissions tab of `RolePresetDetailDrawer`: the preset's permission
 * entries in `RBACPermissionGrid`, saved as the two bulk preset-permission
 * mutations.
 */
const RolePresetPermissionTable: React.FC<RolePresetPermissionTableProps> = ({
  rolePresetFrgmt,
}) => {
  'use memo';
  const { logger } = useBAILogger();
  const { getErrorMessage } = useErrorMessageResolver();

  const rolePreset = useFragment(
    graphql`
      fragment RolePresetPermissionTableFragment on RolePreset {
        id
        entityId
        scopeType
      }
    `,
    rolePresetFrgmt,
  );
  const rolePresetId = rolePreset.entityId;

  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);
  const data = useLazyLoadQuery<RolePresetPermissionTableQuery>(
    graphql`
      query RolePresetPermissionTableQuery($rolePresetId: UUID!) {
        rolePreset(id: $rolePresetId) {
          # The list row reads the unargumented field; refetching it here
          # keeps its Permissions count current after a save.
          permissionCount: permissionPresets {
            totalCount
          }
          page0: permissionPresets(limit: 100, offset: 0) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page1: permissionPresets(limit: 100, offset: 100) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page2: permissionPresets(limit: 100, offset: 200) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page3: permissionPresets(limit: 100, offset: 300) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page4: permissionPresets(limit: 100, offset: 400) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
        }
      }
    `,
    { rolePresetId },
    {
      fetchKey: deferredFetchKey,
      fetchPolicy:
        deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
    },
  );

  const addPermissions =
    useMutationWithPromise<RolePresetPermissionTableAddMutation>(graphql`
      mutation RolePresetPermissionTableAddMutation(
        $input: PartialBulkAddRolePresetPermissionInput!
      ) {
        partialBulkAddRolePresetPermission(input: $input) {
          successes {
            id
          }
          failed {
            entityType
            permission
            message
          }
        }
      }
    `);
  const removePermissions =
    useMutationWithPromise<RolePresetPermissionTableRemoveMutation>(graphql`
      mutation RolePresetPermissionTableRemoveMutation(
        $input: PartialBulkRemoveRolePresetPermissionInput!
      ) {
        partialBulkRemoveRolePresetPermission(input: $input) {
          successes {
            id
          }
          failed {
            permissionPresetId
            message
          }
        }
      }
    `);

  const grants = [
    data.rolePreset?.page0,
    data.rolePreset?.page1,
    data.rolePreset?.page2,
    data.rolePreset?.page3,
    data.rolePreset?.page4,
  ]
    .flatMap((page) => page?.items ?? [])
    .map((node) => ({
      id: node.fieldId,
      entityType: node.entityType,
      permission: node.permission,
    }));

  const save = async ({ toGrant, toRevoke }: RBACPermissionChanges) => {
    const failures: RBACPermissionSaveFailure[] = [];
    const addRequests = _.chunk(toGrant, PERMISSION_BULK_MAX_ITEMS).map(
      (chunk) =>
        addPermissions({
          input: {
            rolePresetId,
            permissions: chunk.map(({ entityType, bit }) => ({
              entityType,
              permission: bit,
            })),
          },
        }).then(
          (result) => {
            result.partialBulkAddRolePresetPermission.failed.forEach(
              (failure) => {
                logger.error(
                  'Failed to add preset permission',
                  failure.message,
                );
                failures.push({
                  entityType: failure.entityType ?? '',
                  bit: failure.permission ?? '',
                  message: failure.message,
                });
              },
            );
          },
          (reason) => {
            logger.error('Failed to add preset permissions', reason);
            chunk.forEach(({ entityType, bit }) =>
              failures.push({
                entityType,
                bit,
                message: getErrorMessage(reason),
              }),
            );
          },
        ),
    );
    const removeRequests = _.chunk(toRevoke, PERMISSION_BULK_MAX_ITEMS).map(
      (chunk) =>
        removePermissions({
          input: { permissionPresetIds: chunk.map(({ id }) => id) },
        }).then(
          (result) => {
            const failedById = new Map(
              result.partialBulkRemoveRolePresetPermission.failed.map(
                (failure) => [
                  String(failure.permissionPresetId),
                  failure.message,
                ],
              ),
            );
            chunk.forEach(({ entityType, bit, id }) => {
              const failureMessage = failedById.get(id);
              if (failureMessage !== undefined) {
                logger.error(
                  'Failed to remove preset permission',
                  failureMessage,
                );
                failures.push({ entityType, bit, message: failureMessage });
              }
            });
          },
          (reason) => {
            logger.error('Failed to remove preset permissions', reason);
            chunk.forEach(({ entityType, bit }) =>
              failures.push({
                entityType,
                bit,
                message: getErrorMessage(reason),
              }),
            );
          },
        ),
    );
    await Promise.all([...addRequests, ...removeRequests]);
    return failures;
  };

  return (
    <RBACPermissionGrid
      scopeType={rolePreset.scopeType}
      grants={grants}
      grantsVersion={deferredFetchKey}
      loading={deferredFetchKey !== fetchKey}
      fetchKey={fetchKey}
      onRefresh={updateFetchKey}
      onSave={save}
    />
  );
};

export default RolePresetPermissionTable;
