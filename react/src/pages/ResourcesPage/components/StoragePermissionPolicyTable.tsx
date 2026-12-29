/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  StoragePermissionPolicyTableUpdateMutation,
  StorageVolumePermission,
} from '../../../__generated__/StoragePermissionPolicyTableUpdateMutation.graphql';
import {
  StoragePermissionPolicyTable_policiesFrgmt$data,
  StoragePermissionPolicyTable_policiesFrgmt$key,
} from '../../../__generated__/StoragePermissionPolicyTable_policiesFrgmt.graphql';
import StoragePermissionEditModal from './StoragePermissionEditModal';
import { STORAGE_PERMISSION_LABEL_KEYS } from './storagePermissionKeys';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAINameActionCell,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  type BAITableProps,
  formatNumber,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleCheck, CircleX, SquarePenIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

type StoragePolicyRow = StoragePermissionPolicyTable_policiesFrgmt$data[number];

export interface StoragePermissionPolicyTableProps extends BAITableProps<StoragePolicyRow> {
  /** The page of storage policies to render. The panel owns the query. */
  policiesFrgmt: StoragePermissionPolicyTable_policiesFrgmt$key;
}

const StoragePermissionPolicyTable: React.FC<
  StoragePermissionPolicyTableProps
> = ({ policiesFrgmt, ...tableProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const [editingRow, setEditingRow] = useState<StoragePolicyRow | null>(null);

  const rows = _.compact(
    useFragment(
      graphql`
        fragment StoragePermissionPolicyTable_policiesFrgmt on StoragePolicy
        @relay(plural: true) {
          id
          entityId
          name
          maxVfolderCount
          maxQuotaScopeSize
          permissions
        }
      `,
      policiesFrgmt,
    ),
  );

  const [commitUpdatePolicy] =
    useMutation<StoragePermissionPolicyTableUpdateMutation>(graphql`
      mutation StoragePermissionPolicyTableUpdateMutation(
        $id: UUID!
        $input: UpdateStoragePolicyInput!
      ) {
        updateStoragePolicy(id: $id, input: $input) {
          id
          permissions
        }
      }
    `);

  const handleSave = async (
    newKeys: string[],
  ): Promise<{ ok: boolean; msg?: string | null }> => {
    const policyId = editingRow?.entityId;
    if (!policyId) {
      return { ok: false, msg: t('storageHost.permission.SaveFailed') };
    }
    return new Promise((resolve) => {
      commitUpdatePolicy({
        variables: {
          id: policyId,
          input: {
            permissions: newKeys as StorageVolumePermission[],
          },
        },
        onCompleted: (res, errors) => {
          if (errors?.length || !res?.updateStoragePolicy) {
            resolve({ ok: false, msg: errors?.[0]?.message });
          } else {
            resolve({ ok: true });
          }
        },
        onError: (err) =>
          resolve({
            ok: false,
            msg: getErrorMessage(err, t('storageHost.permission.SaveFailed')),
          }),
      });
    });
  };

  const permissionKeys = Object.keys(STORAGE_PERMISSION_LABEL_KEYS);

  return (
    <>
      <BAITable
        scroll={{ x: 'max-content' }}
        size="small"
        {...tableProps}
        rowKey="id"
        resizable={false}
        dataSource={rows}
        locale={{
          emptyText: t('storageHost.permission.NoStoragePolicies'),
          ...(tableProps.locale ?? {}),
        }}
        columns={[
          {
            title: t('storageHost.permission.Name'),
            key: 'name',
            fixed: 'left',
            width: 240,
            render: (_value: StoragePolicyRow, row: StoragePolicyRow) => (
              <BAINameActionCell
                title={
                  <BAIText
                    ellipsis={{ tooltip: row.name }}
                    style={{ maxWidth: 160 }}
                  >
                    {row.name}
                  </BAIText>
                }
                showActions="always"
                actions={[
                  {
                    key: 'edit',
                    title: t('storageHost.permission.EditPermissionsAction'),
                    icon: <SquarePenIcon />,
                    onClick: () => setEditingRow(row),
                  },
                ]}
              />
            ),
          },
          {
            title: t('storageHost.MaxFolderCount'),
            key: 'maxVfolderCount',
            render: (_value: StoragePolicyRow, row: StoragePolicyRow) =>
              row.maxVfolderCount ?? '-',
          },
          {
            title: t('storageHost.MaxQuotaScopeSize') + ' (GB)',
            key: 'maxQuotaScopeSize',
            render: (_value: StoragePolicyRow, row: StoragePolicyRow) =>
              row.maxQuotaScopeSize
                ? formatNumber(row.maxQuotaScopeSize / 10 ** 9)
                : '-',
          },
          ...permissionKeys.map((permKey) => ({
            title: t(STORAGE_PERMISSION_LABEL_KEYS[permKey]),
            key: permKey,
            align: 'center' as const,
            render: (_value: StoragePolicyRow, row: StoragePolicyRow) =>
              (row.permissions as ReadonlyArray<string>).includes(permKey) ? (
                <CircleCheck
                  style={{ color: token('--color-success') }}
                  size="1em"
                />
              ) : (
                <CircleX
                  style={{ color: token('--color-text-disabled') }}
                  size="1em"
                />
              ),
          })),
        ]}
      />
      <BAIUnmountAfterClose>
        <StoragePermissionEditModal
          open={!!editingRow}
          permissionKeys={permissionKeys}
          targets={
            editingRow
              ? [
                  {
                    id: editingRow.entityId,
                    name: editingRow.name,
                    enabled: new Set<string>(editingRow.permissions),
                  },
                ]
              : []
          }
          onRequestClose={() => setEditingRow(null)}
          onSave={handleSave}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default StoragePermissionPolicyTable;
