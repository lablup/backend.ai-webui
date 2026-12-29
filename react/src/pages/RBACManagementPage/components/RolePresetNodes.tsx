/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  RolePresetNodesFragment$data,
  RolePresetNodesFragment$key,
} from '../../../__generated__/RolePresetNodesFragment.graphql';
import TableColumnsSettingModal from '../../../components/TableColumnsSettingModal';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import { useHiddenColumnKeysSetting } from '../../../hooks/useHiddenColumnKeysSetting';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Token } from '@lablup/ui-common/Token';
import {
  type BAIEntityLabel,
  BAIColumnType,
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAITable,
  BAITableProps,
  tokenColorForTagColor,
  useIsLabelableEntityType,
  useReloadEntityLabels,
  useBAITableSettingModal,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import _ from 'lodash';
import { Settings } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type RolePresetNodeInList = NonNullable<
  RolePresetNodesFragment$data[number]
>;

/**
 * The `RolePresetOrderBy` fields the columns sort by. No index serves the
 * order by name, so the name column does not sort.
 */
export const rolePresetOrderFields = ['createdAt', 'updatedAt'] as const;

interface RolePresetNodesProps extends Omit<
  BAITableProps<RolePresetNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  rolePresetsFrgmt: RolePresetNodesFragment$key;
  customizeColumns?: (
    baseColumns: BAIColumnType<RolePresetNodeInList>[],
  ) => BAIColumnType<RolePresetNodeInList>[];
  onChangeOrder?: (order: string | null) => void;
  /** Fired when a label token is clicked; the surface filters its list by it. */
  onLabelClick?: (label: BAIEntityLabel) => void;
}

const RolePresetNodes: React.FC<RolePresetNodesProps> = ({
  rolePresetsFrgmt,
  customizeColumns,
  onChangeOrder,
  onLabelClick,
  ...tableProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('role_preset');
  const reloadEntityLabels = useReloadEntityLabels();
  const [labelingRolePreset, setLabelingRolePreset] =
    useState<RolePresetNodeInList | null>(null);
  const [hiddenColumnKeys, setHiddenColumnKeys] =
    useHiddenColumnKeysSetting('RolePresetList');
  const columnSetting = useBAITableSettingModal();

  const rolePresets = useFragment(
    graphql`
      fragment RolePresetNodesFragment on RolePreset @relay(plural: true) {
        id
        entityId
        name
        scopeType
        autoAssign
        createdAt
        updatedAt
        permissionPresets {
          totalCount
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
      }
    `,
    rolePresetsFrgmt,
  );

  const columns: BAIColumnType<RolePresetNodeInList>[] = [
    {
      key: 'name',
      title: t('rbac.PresetName'),
      dataIndex: 'name',
      fixed: 'left' as const,
    },
    {
      key: 'scopeType',
      title: t('rbac.ScopeType'),
      dataIndex: 'scopeType',
      // TODO(needs-backend): RolePresetOrderBy has no scopeType, so the column does not sort.
      render: (scopeType: string) => (
        <Token
          color={tokenColorForTagColor('blue')}
          label={t(rbacTypeI18nKey(scopeType), { defaultValue: scopeType })}
        />
      ),
    },
    {
      key: 'permissions',
      title: t('rbac.Permissions'),
      render: (_value, record: RolePresetNodeInList) =>
        record.permissionPresets.totalCount,
    },
    {
      key: 'autoAssign',
      title: t('rbac.AutoAssign'),
      dataIndex: 'autoAssign',
      render: (autoAssign: boolean) => (
        <Token
          color={tokenColorForTagColor(autoAssign ? 'green' : 'default')}
          label={autoAssign ? t('general.Active') : t('general.Inactive')}
        />
      ),
    },
    {
      key: 'createdAt',
      title: t('general.CreatedAt'),
      dataIndex: 'createdAt',
      sorter: true,
      render: (createdAt: string) =>
        createdAt ? dayjs(createdAt).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      key: 'updatedAt',
      title: t('general.UpdatedAt'),
      dataIndex: 'updatedAt',
      sorter: true,
      render: (updatedAt: string) =>
        updatedAt ? dayjs(updatedAt).format('YYYY-MM-DD HH:mm') : '-',
    },
    ...(isLabelable
      ? [
          {
            key: 'labels',
            title: t('entityLabel.Labels'),
            render: (_value: unknown, record: RolePresetNodeInList) => (
              <BAIEntityLabelCell
                entityLabelsFrgmt={record.entityLabels}
                onEdit={() => setLabelingRolePreset(record)}
                onLabelClick={onLabelClick}
              />
            ),
          },
        ]
      : []),
  ];

  const allColumns = customizeColumns ? customizeColumns(columns) : columns;
  const displayedColumns = _.filter(
    allColumns,
    (column) => !_.includes(hiddenColumnKeys, _.toString(column?.key)),
  );

  const { pagination, ...restTableProps } = tableProps;

  return (
    <>
      <BAITable<RolePresetNodeInList>
        scroll={{ x: 'max-content' }}
        rowKey="id"
        dataSource={rolePresets as RolePresetNodeInList[]}
        columns={displayedColumns}
        {...restTableProps}
        pagination={
          pagination
            ? {
                ...pagination,
                extraContent: (
                  <IconButton
                    variant="ghost"
                    icon={<Settings size="1em" />}
                    label={t('table.SettingTable')}
                    {...columnSetting.triggerProps}
                  />
                ),
              }
            : pagination
        }
        onChangeOrder={(order) => {
          onChangeOrder?.(order || null);
        }}
      />
      <BAIEntityLabelSettingModal
        open={!!labelingRolePreset}
        entityType="role_preset"
        targets={
          labelingRolePreset
            ? [
                {
                  entityId: labelingRolePreset.entityId,
                  name: labelingRolePreset.name ?? undefined,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingRolePreset?.entityLabels}
        onRequestClose={(success) => {
          if (success && labelingRolePreset)
            reloadEntityLabels(labelingRolePreset.id);
          setLabelingRolePreset(null);
        }}
      />
      <TableColumnsSettingModal
        open={columnSetting.open}
        onRequestClose={(values) => {
          values?.selectedColumnKeys &&
            setHiddenColumnKeys(
              _.difference(
                allColumns.map((column) => _.toString(column.key)),
                values?.selectedColumnKeys,
              ),
            );
          columnSetting.close();
        }}
        columns={allColumns}
        hiddenColumnKeys={hiddenColumnKeys}
      />
    </>
  );
};

export default RolePresetNodes;
