/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DomainStoragePermissionTableLatestQuery } from '../../../__generated__/DomainStoragePermissionTableLatestQuery.graphql';
import { DomainStoragePermissionTableReplaceMutation } from '../../../__generated__/DomainStoragePermissionTableReplaceMutation.graphql';
import { DomainStoragePermissionTable_domainFrgmt$key } from '../../../__generated__/DomainStoragePermissionTable_domainFrgmt.graphql';
import { DomainStoragePermissionTable_storageVolumeFrgmt$key } from '../../../__generated__/DomainStoragePermissionTable_storageVolumeFrgmt.graphql';
import StorageGroupAssignmentModal from './StorageGroupAssignmentModal';
import {
  STORAGE_PERMISSION_KEYS,
  STORAGE_PERMISSION_LABEL_KEYS,
} from './storagePermissionKeys';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAINameActionCell,
  BAITable,
  BAIUnmountAfterClose,
  type BAITableProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleCheck, CircleX, SquarePenIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

interface DomainRow {
  entityId: string;
  name: string;
  policyId: string | null;
  profileId: string | null;
  policyName: string | null;
  profileName: string | null;
  permissions: ReadonlyArray<string>;
}

export interface DomainStoragePermissionTableProps extends BAITableProps<DomainRow> {
  /** Fragment for the storage volume, read for its storage group. */
  storageVolumeFrgmt: DomainStoragePermissionTable_storageVolumeFrgmt$key;
  /**
   * Fragment for the selected domain. The parent owns the query. Null or
   * undefined renders the empty state.
   */
  domainFrgmt: DomainStoragePermissionTable_domainFrgmt$key | null | undefined;
  /** Called after a successful save so the parent can refetch the domain. */
  onSaved?: () => void;
}

const DomainStoragePermissionTable: React.FC<
  DomainStoragePermissionTableProps
> = ({ storageVolumeFrgmt, domainFrgmt, onSaved, ...tableProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const storageVolume = useFragment(
    graphql`
      fragment DomainStoragePermissionTable_storageVolumeFrgmt on StorageVolume {
        storageGroupId
      }
    `,
    storageVolumeFrgmt,
  );
  const storageGroupId = storageVolume?.storageGroupId;

  const domain = useFragment(
    graphql`
      fragment DomainStoragePermissionTable_domainFrgmt on Domain {
        entityId
        name
        storageGroupAssignments {
          storageGroupId
          storagePolicyId
          storageProfileId
          storagePolicy {
            name
            permissions
          }
          storageProfile {
            name
          }
        }
      }
    `,
    domainFrgmt ?? null,
  );

  const environment = useRelayEnvironment();
  const [commitReplace] =
    useMutation<DomainStoragePermissionTableReplaceMutation>(graphql`
      mutation DomainStoragePermissionTableReplaceMutation(
        $domainId: UUID!
        $input: ReplaceStorageGroupAssignmentsInput!
      ) {
        replaceDomainStorageGroupAssignments(
          domainId: $domainId
          input: $input
        ) {
          storageGroupId
        }
      }
    `);

  const assignment = domain?.storageGroupAssignments.find(
    (item) => item.storageGroupId === storageGroupId,
  );
  const rows: DomainRow[] = domain
    ? [
        {
          entityId: domain.entityId,
          name: domain.name,
          policyId: assignment?.storagePolicyId ?? null,
          profileId: assignment?.storageProfileId ?? null,
          policyName: assignment?.storagePolicy?.name ?? null,
          profileName: assignment?.storageProfile?.name ?? null,
          permissions: assignment?.storagePolicy?.permissions ?? [],
        },
      ]
    : [];

  const handleSave = async (
    policyId: string | null,
    profileId: string | null,
  ): Promise<{ ok: boolean; msg?: string | null }> => {
    if (!domain || !storageGroupId) {
      return { ok: false, msg: t('storageHost.permission.SaveFailed') };
    }
    // The mutation replaces every assignment of the domain, so the other
    // storage groups are sent back as they are, read again just before saving.
    let latest;
    try {
      latest = await fetchQuery<DomainStoragePermissionTableLatestQuery>(
        environment,
        graphql`
          query DomainStoragePermissionTableLatestQuery($id: UUID!) {
            domain(id: $id) {
              storageGroupAssignments {
                storageGroupId
                storagePolicyId
                storageProfileId
              }
            }
          }
        `,
        { id: domain.entityId },
        { fetchPolicy: 'network-only' },
      ).toPromise();
    } catch (err) {
      return {
        ok: false,
        msg: getErrorMessage(err, t('storageHost.permission.SaveFailed')),
      };
    }
    // Without the latest assignments the replace would drop the other
    // storage groups of the domain.
    if (!latest?.domain) {
      return { ok: false, msg: t('storageHost.permission.SaveFailed') };
    }
    const items = [
      ...latest.domain.storageGroupAssignments
        .filter((item) => item.storageGroupId !== storageGroupId)
        .map((item) => ({
          storageGroupId: item.storageGroupId,
          storagePolicyId: item.storagePolicyId,
          storageProfileId: item.storageProfileId,
        })),
      // Both empty removes the assignment of this storage group.
      ...(policyId || profileId
        ? [
            {
              storageGroupId,
              storagePolicyId: policyId,
              storageProfileId: profileId,
            },
          ]
        : []),
    ];
    return new Promise((resolve) => {
      commitReplace({
        variables: { domainId: domain.entityId, input: { items } },
        onCompleted: (_res, errors) => {
          if (errors?.length) {
            resolve({ ok: false, msg: errors[0]?.message });
          } else {
            onSaved?.();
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

  return (
    <>
      <BAITable
        scroll={{ x: 'max-content' }}
        size="small"
        {...tableProps}
        locale={{ emptyText: t('storageHost.permission.NoDomainSelected') }}
        rowKey="entityId"
        resizable={false}
        pagination={false}
        dataSource={rows}
        columns={[
          {
            title: t('storageHost.permission.Name'),
            dataIndex: 'name',
            key: 'name',
            fixed: 'left',
            render: (name: string) => (
              <BAINameActionCell
                title={
                  <Text maxLines={1} style={{ maxWidth: 160 }}>
                    {name}
                  </Text>
                }
                showActions="always"
                actions={[
                  {
                    key: 'edit',
                    title: t('storageHost.permission.EditAssignmentAction'),
                    icon: <SquarePenIcon />,
                    onClick: () => setIsEditing(true),
                  },
                ]}
              />
            ),
          },
          {
            title: t('storageHost.StoragePolicy'),
            key: 'policy',
            render: (_value: unknown, row: DomainRow) => row.policyName ?? '-',
          },
          ...STORAGE_PERMISSION_KEYS.map((permKey) => ({
            title: t(STORAGE_PERMISSION_LABEL_KEYS[permKey]),
            key: permKey,
            align: 'center' as const,
            render: (_value: unknown, row: DomainRow) =>
              row.permissions.includes(permKey) ? (
                <CircleCheck
                  style={{ color: token('--preset-purple-5') }}
                  size="1em"
                />
              ) : (
                <CircleX
                  style={{ color: token('--color-text-disabled') }}
                  size="1em"
                />
              ),
          })),
          {
            title: t('storageHost.StorageProfile'),
            key: 'profile',
            render: (_value: unknown, row: DomainRow) => row.profileName ?? '-',
          },
        ]}
      />
      <BAIUnmountAfterClose>
        <StorageGroupAssignmentModal
          open={isEditing}
          targets={rows.map((row) => ({
            id: row.entityId,
            name: row.name,
            policyId: row.policyId,
            profileId: row.profileId,
          }))}
          onRequestClose={() => setIsEditing(false)}
          onSave={handleSave}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DomainStoragePermissionTable;
