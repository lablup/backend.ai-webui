/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectStoragePermissionTableLatestQuery } from '../../../__generated__/ProjectStoragePermissionTableLatestQuery.graphql';
import {
  ProjectStoragePermissionTableQuery as ProjectStoragePermissionTableQueryType,
  type AdminProjectFilter,
  type ProjectOrderBy,
} from '../../../__generated__/ProjectStoragePermissionTableQuery.graphql';
import { ProjectStoragePermissionTableReplaceMutation } from '../../../__generated__/ProjectStoragePermissionTableReplaceMutation.graphql';
import { ProjectStoragePermissionTable_storageVolumeFrgmt$key } from '../../../__generated__/ProjectStoragePermissionTable_storageVolumeFrgmt.graphql';
import { convertToV2OrderBy } from '../../../helper';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import StorageGroupAssignmentModal from './StorageGroupAssignmentModal';
import {
  STORAGE_PERMISSION_KEYS,
  STORAGE_PERMISSION_LABEL_KEYS,
} from './storagePermissionKeys';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISelectionLabel,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  combineFilters,
  useFetchKey,
  type BAITableProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleCheck, CircleX, SquarePenIcon } from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

type ProjectRow = NonNullable<
  ProjectStoragePermissionTableQueryType['response']['adminProjects']
>['items'][number];

export interface ProjectStoragePermissionTableProps extends BAITableProps<ProjectRow> {
  /** Fragment for the storage volume, read for its storage group. */
  storageVolumeFrgmt: ProjectStoragePermissionTable_storageVolumeFrgmt$key;
  /** `entityId` of the domain whose projects are listed. */
  domainId: string;
  loading?: boolean;
}

const ProjectStoragePermissionTable: React.FC<
  ProjectStoragePermissionTableProps
> = ({ storageVolumeFrgmt, domainId, loading, ...tableProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();

  const storageVolume = useFragment(
    graphql`
      fragment ProjectStoragePermissionTable_storageVolumeFrgmt on StorageVolume {
        storageGroupId
      }
    `,
    storageVolumeFrgmt,
  );
  const storageGroupId = storageVolume?.storageGroupId;

  // Empty when the modal is closed. One row is a single edit, many a bulk edit.
  const [editingRows, setEditingRows] = useState<ProjectRow[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });
  const [filter, setFilter] = useState<AdminProjectFilter | undefined>(
    undefined,
  );
  const [order, setOrder] = useState<string | undefined>(undefined);

  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const queryVariables = {
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    filter: combineFilters<AdminProjectFilter>([
      { domainId: { equals: domainId } },
      filter,
    ]),
    orderBy: convertToV2OrderBy<ProjectOrderBy>(order) ?? null,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { adminProjects } =
    useLazyLoadQuery<ProjectStoragePermissionTableQueryType>(
      graphql`
        query ProjectStoragePermissionTableQuery(
          $limit: Int
          $offset: Int
          $filter: AdminProjectFilter
          $orderBy: [ProjectOrderBy!]
        ) {
          adminProjects(
            limit: $limit
            offset: $offset
            filter: $filter
            orderBy: $orderBy
          ) {
            totalCount
            items {
              id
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
          }
        }
      `,
      deferredQueryVariables,
      {
        fetchPolicy: 'network-only',
        fetchKey: deferredFetchKey,
      },
    );

  const rows = _.compact(adminProjects?.items);

  const environment = useRelayEnvironment();
  const [commitReplace] =
    useMutation<ProjectStoragePermissionTableReplaceMutation>(graphql`
      mutation ProjectStoragePermissionTableReplaceMutation(
        $projectId: UUID!
        $input: ReplaceStorageGroupAssignmentsInput!
      ) {
        replaceProjectStorageGroupAssignments(
          projectId: $projectId
          input: $input
        ) {
          storageGroupId
        }
      }
    `);

  const assignmentOf = (row: ProjectRow) =>
    row.storageGroupAssignments.find(
      (item) => item.storageGroupId === storageGroupId,
    );

  type LatestAssignment = {
    storageGroupId: string;
    storagePolicyId: string | null | undefined;
    storageProfileId: string | null | undefined;
  };

  // Reads the assignments of all rows again with one request for each 100 ids.
  const readLatestAssignments = async (
    ids: string[],
  ): Promise<Map<string, ReadonlyArray<LatestAssignment>>> => {
    const latest = new Map<string, ReadonlyArray<LatestAssignment>>();
    for (const idChunk of _.chunk(ids, 100)) {
      const result = await fetchQuery<ProjectStoragePermissionTableLatestQuery>(
        environment,
        graphql`
          query ProjectStoragePermissionTableLatestQuery(
            $filter: AdminProjectFilter
          ) {
            adminProjects(filter: $filter, limit: 100) {
              items {
                entityId
                storageGroupAssignments {
                  storageGroupId
                  storagePolicyId
                  storageProfileId
                }
              }
            }
          }
        `,
        { filter: { entityId: { in: idChunk } } },
        { fetchPolicy: 'network-only' },
      ).toPromise();
      for (const item of result?.adminProjects?.items ?? []) {
        latest.set(item.entityId, item.storageGroupAssignments);
      }
    }
    return latest;
  };

  const commitRow = (
    row: ProjectRow,
    latestAssignments: ReadonlyArray<LatestAssignment> | undefined,
    policyId: string | null,
    profileId: string | null,
  ): Promise<{ ok: boolean; msg?: string | null }> => {
    // Without the latest assignments the replace would drop the other
    // storage groups of the project.
    if (!storageGroupId || !latestAssignments) {
      return Promise.resolve({
        ok: false,
        msg: t('storageHost.permission.SaveFailed'),
      });
    }
    // The mutation replaces every assignment of the project, so the other
    // storage groups are sent back as they are.
    const items = [
      ...latestAssignments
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
        variables: { projectId: row.entityId, input: { items } },
        onCompleted: (_res, errors) =>
          resolve({ ok: !errors?.length, msg: errors?.[0]?.message }),
        onError: (err) =>
          resolve({
            ok: false,
            msg: getErrorMessage(err, t('storageHost.permission.SaveFailed')),
          }),
      });
    });
  };

  const handleSave = async (
    policyId: string | null,
    profileId: string | null,
  ): Promise<{ ok: boolean; msg?: string | null }> => {
    if (editingRows.length === 0) {
      return { ok: false, msg: t('storageHost.permission.SaveFailed') };
    }

    let latest: Map<string, ReadonlyArray<LatestAssignment>>;
    try {
      latest = await readLatestAssignments(
        editingRows.map((row) => row.entityId),
      );
    } catch (err) {
      return {
        ok: false,
        msg: getErrorMessage(err, t('storageHost.permission.SaveFailed')),
      };
    }

    // Apply the chosen policy and profile to every editing row (single or bulk
    // overwrite).
    const settled = await Promise.all(
      editingRows.map((row) =>
        commitRow(row, latest.get(row.entityId), policyId, profileId),
      ),
    );

    const okCount = settled.filter((s) => s.ok).length;
    const total = settled.length;
    if (okCount > 0) {
      updateFetchKey();
      setSelectedRowKeys([]);
    }
    if (okCount === total) {
      return { ok: true };
    }
    if (okCount === 0) {
      return {
        ok: false,
        msg: settled.find((s) => !s.ok)?.msg,
      };
    }
    return {
      ok: true,
      msg: t('storageHost.permission.PartialSaveSuccess', {
        success: okCount,
        total,
      }),
    };
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      <BAIFlex align="center" gap="xs">
        <BAIFlex gap="xs" justify="between" align="start" style={{ flex: 1 }}>
          <BAIGraphQLPropertyFilter<AdminProjectFilter>
            style={{ flex: 1 }}
            filterProperties={[
              {
                key: 'name',
                propertyLabel: t('resourcePolicy.Name'),
                type: 'string',
              },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setTablePaginationOption({ current: 1 });
              setSelectedRowKeys([]);
            }}
          />
          {selectedRowKeys.length > 0 ? (
            <BAIFlex align="center" gap="xs" style={{ flexShrink: 0 }}>
              <BAISelectionLabel
                count={selectedRowKeys.length}
                onClearSelection={() => setSelectedRowKeys([])}
              />
              <Tooltip
                content={t('storageHost.permission.EditAssignmentAction')}
              >
                <BAIButton
                  icon={
                    <SquarePenIcon style={{ color: token('--color-info') }} />
                  }
                  onClick={() =>
                    setEditingRows(
                      rows.filter((row) => selectedRowKeys.includes(row.id)),
                    )
                  }
                />
              </Tooltip>
            </BAIFlex>
          ) : null}
          <BAIFetchKeyButton
            value={fetchKey}
            onChange={() => updateFetchKey()}
            loading={deferredQueryVariables !== queryVariables || loading}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        size="small"
        {...tableProps}
        locale={{ emptyText: t('storageHost.permission.NoProjectsInDomain') }}
        rowKey="id"
        resizable={false}
        order={order}
        onChangeOrder={(newOrder) => {
          setOrder(newOrder);
          setTablePaginationOption({ current: 1 });
          setSelectedRowKeys([]);
        }}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminProjects?.totalCount ?? 0,
          onChange: (current, pageSize) => {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({ current, pageSize });
              setSelectedRowKeys([]);
            }
          },
        }}
        loading={queryVariables !== deferredQueryVariables}
        dataSource={rows}
        rowSelection={{
          type: 'checkbox',
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        columns={[
          {
            title: t('resourcePolicy.Name'),
            dataIndex: 'name',
            key: 'name',
            fixed: 'left',
            sorter: true,
            render: (_value: string, row: ProjectRow) => (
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
                    title: t('storageHost.permission.EditAssignmentAction'),
                    icon: <SquarePenIcon />,
                    onClick: () => setEditingRows([row]),
                  },
                ]}
              />
            ),
          },
          {
            title: t('storageHost.StoragePolicy'),
            key: 'policy',
            render: (_value: unknown, row: ProjectRow) =>
              assignmentOf(row)?.storagePolicy?.name ?? '-',
          },
          ...STORAGE_PERMISSION_KEYS.map((permKey) => ({
            title: t(STORAGE_PERMISSION_LABEL_KEYS[permKey]),
            key: permKey,
            align: 'center' as const,
            render: (_value: unknown, row: ProjectRow) =>
              (
                assignmentOf(row)?.storagePolicy?.permissions as
                  ReadonlyArray<string> | undefined
              )?.includes(permKey) ? (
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
          {
            title: t('storageHost.StorageProfile'),
            key: 'profile',
            render: (_value: unknown, row: ProjectRow) =>
              assignmentOf(row)?.storageProfile?.name ?? '-',
          },
        ]}
      />
      <BAIUnmountAfterClose>
        <StorageGroupAssignmentModal
          open={editingRows.length > 0}
          title={
            editingRows.length > 1
              ? `${t('storageHost.permission.EditAssignmentAction')} (${editingRows.length})`
              : undefined
          }
          targets={editingRows.map((row) => ({
            id: row.entityId,
            name: row.name,
            policyId: assignmentOf(row)?.storagePolicyId,
            profileId: assignmentOf(row)?.storageProfileId,
          }))}
          onRequestClose={() => setEditingRows([])}
          onSave={handleSave}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default ProjectStoragePermissionTable;
