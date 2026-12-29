/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RolePermissionSummaryTableFragment$key } from '../../../__generated__/RolePermissionSummaryTableFragment.graphql';
import { RolePermissionSummaryTableGrantMutation } from '../../../__generated__/RolePermissionSummaryTableGrantMutation.graphql';
import { RolePermissionSummaryTableQuery } from '../../../__generated__/RolePermissionSummaryTableQuery.graphql';
import { RolePermissionSummaryTableRevokeMutation } from '../../../__generated__/RolePermissionSummaryTableRevokeMutation.graphql';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import RBACPermissionGrid, {
  PERMISSION_BULK_MAX_ITEMS,
  type RBACPermissionChanges,
  type RBACPermissionSaveFailure,
} from './RBACPermissionGrid';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIFlex,
  BAIId,
  BAIText,
  INITIAL_FETCH_KEY,
  useBAILogger,
  useFetchKey,
  useMutationWithPromise,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

export interface RolePermissionSummaryTableProps {
  roleNodeFrgmt: RolePermissionSummaryTableFragment$key;
  /** The role's scope, resolved by the drawer content (it selects `scope`
   *  once for both; a second selection would ride the role list query). */
  scopeName: string | null;
  scopeId: string;
}

/**
 * The Permissions tab of `RoleDetailDrawerV2`: the role's grants in
 * `RBACPermissionGrid`, saved as the two bulk role-permission mutations.
 */
const RolePermissionSummaryTable: React.FC<RolePermissionSummaryTableProps> = ({
  roleNodeFrgmt,
  scopeName,
  scopeId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();

  const role = useFragment(
    graphql`
      fragment RolePermissionSummaryTableFragment on Role {
        id
        entityId
        source
        scopeType
      }
    `,
    roleNodeFrgmt,
  );
  const roleId = role.entityId;
  const scopeType = role.scopeType ?? '';

  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);
  const data = useLazyLoadQuery<RolePermissionSummaryTableQuery>(
    graphql`
      query RolePermissionSummaryTableQuery($roleId: UUID!) {
        role(id: $roleId) {
          page0: permissions(limit: 100, offset: 0) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page1: permissions(limit: 100, offset: 100) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page2: permissions(limit: 100, offset: 200) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page3: permissions(limit: 100, offset: 300) {
            items {
              id
              fieldId
              entityType
              permission
            }
          }
          page4: permissions(limit: 100, offset: 400) {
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
    { roleId },
    {
      fetchKey: deferredFetchKey,
      fetchPolicy:
        deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
    },
  );

  const grantPermissions =
    useMutationWithPromise<RolePermissionSummaryTableGrantMutation>(graphql`
      mutation RolePermissionSummaryTableGrantMutation(
        $input: PartialBulkAddRolePermissionInput!
      ) {
        partialBulkAddRolePermission(input: $input) {
          successes {
            id
            entityType
            permission
          }
          failed {
            entityType
            permission
            message
          }
        }
      }
    `);
  const revokePermissions =
    useMutationWithPromise<RolePermissionSummaryTableRevokeMutation>(graphql`
      mutation RolePermissionSummaryTableRevokeMutation(
        $input: PartialBulkRemoveRolePermissionInput!
      ) {
        partialBulkRemoveRolePermission(input: $input) {
          successes {
            id
          }
          failed {
            permissionId
            message
          }
        }
      }
    `);

  const grants = [
    data.role?.page0,
    data.role?.page1,
    data.role?.page2,
    data.role?.page3,
    data.role?.page4,
  ]
    .flatMap((page) => page?.items ?? [])
    .map((node) => ({
      id: node.fieldId,
      entityType: node.entityType,
      permission: node.permission,
    }));

  const save = async ({ toGrant, toRevoke }: RBACPermissionChanges) => {
    const failures: RBACPermissionSaveFailure[] = [];
    const grantRequests = _.chunk(toGrant, PERMISSION_BULK_MAX_ITEMS).map(
      (chunk) =>
        grantPermissions({
          input: {
            roleId,
            permissions: chunk.map(({ entityType, bit }) => ({
              entityType,
              permission: bit,
            })),
          },
        }).then(
          (result) => {
            result.partialBulkAddRolePermission.failed.forEach((failure) => {
              logger.error('Failed to grant permission', failure.message);
              failures.push({
                entityType: failure.entityType ?? '',
                bit: failure.permission ?? '',
                message: failure.message,
              });
            });
          },
          (reason) => {
            logger.error('Failed to grant permissions', reason);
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
    const revokeRequests = _.chunk(toRevoke, PERMISSION_BULK_MAX_ITEMS).map(
      (chunk) =>
        revokePermissions({
          input: { permissionIds: chunk.map(({ id }) => id) },
        }).then(
          (result) => {
            const failedById = new Map(
              result.partialBulkRemoveRolePermission.failed.map((failure) => [
                String(failure.permissionId),
                failure.message,
              ]),
            );
            chunk.forEach(({ entityType, bit, id }) => {
              const failureMessage = failedById.get(id);
              if (failureMessage !== undefined) {
                logger.error('Failed to revoke permission', failureMessage);
                failures.push({ entityType, bit, message: failureMessage });
              }
            });
          },
          (reason) => {
            logger.error('Failed to revoke permissions', reason);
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
    await Promise.all([...grantRequests, ...revokeRequests]);
    return failures;
  };

  return (
    <RBACPermissionGrid
      scopeType={scopeType}
      toolbarStart={
        <BAIFlex gap="xs" align="center">
          {scopeName ? (
            <BAIText strong>{scopeName}</BAIText>
          ) : (
            <BAIId uuid={scopeId} style={{ maxWidth: 160 }} />
          )}
          <Token
            color="blue"
            label={t(rbacTypeI18nKey(scopeType), { defaultValue: scopeType })}
          />
        </BAIFlex>
      }
      grants={grants}
      grantsVersion={deferredFetchKey}
      loading={deferredFetchKey !== fetchKey}
      fetchKey={fetchKey}
      readOnly={role.source === 'SYSTEM'}
      onRefresh={updateFetchKey}
      onSave={save}
    />
  );
};

export default RolePermissionSummaryTable;
