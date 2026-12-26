/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentPresetTableFragment$data,
  AdminDeploymentPresetTableFragment$key,
} from '../../../__generated__/AdminDeploymentPresetTableFragment.graphql';
import {
  type BAIEntityLabel,
  BAIColumnType,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAINameActionCell,
  BAIQuestionIconWithTooltip,
  BAISessionClusterMode,
  BAITable,
  BAITableProps,
  BAIText,
  BAIBooleanToken,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useIsLabelableEntityType,
  BAISkeleton,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2, SquarePenIcon } from 'lucide-react';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type DeploymentPresetNodeInList = NonNullable<
  AdminDeploymentPresetTableFragment$data[number]
>;

const availablePresetSorterKeys = ['name', 'rank', 'createdAt'] as const;

const availablePresetSorterValues = [
  ...availablePresetSorterKeys,
  ...availablePresetSorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availablePresetSorterKeys, key);
};

interface AdminDeploymentPresetTableProps extends Omit<
  BAITableProps<DeploymentPresetNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  presetsFrgmt: AdminDeploymentPresetTableFragment$key;
  customizeColumns?: (
    baseColumns: BAIColumnType<DeploymentPresetNodeInList>[],
  ) => BAIColumnType<DeploymentPresetNodeInList>[];
  disableSorter?: boolean;
  onEdit?: (preset: DeploymentPresetNodeInList) => void;
  onDelete?: (preset: DeploymentPresetNodeInList) => void;
  onChangeOrder?: (
    order: (typeof availablePresetSorterValues)[number] | null,
  ) => void;
  /** Fired when a label token is clicked; the surface filters its list by it. */
  onLabelClick?: (label: BAIEntityLabel) => void;
}

const AdminDeploymentPresetTable: React.FC<AdminDeploymentPresetTableProps> = ({
  presetsFrgmt,
  customizeColumns,
  disableSorter,
  onEdit,
  onDelete,
  onChangeOrder,
  onLabelClick,
  ...tableProps
}) => {
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('deployment_preset');

  const presets = useFragment(
    graphql`
      fragment AdminDeploymentPresetTableFragment on DeploymentRevisionPreset
      @relay(plural: true) {
        entityId
        name @required(action: NONE)
        description
        rank
        runtimeVariantId
        runtimeVariant {
          id
          name
        }
        cluster {
          clusterMode
          clusterSize
        }
        execution {
          imageId
          startupCommand
        }
        image {
          id
          identity {
            canonicalName
            architecture
          }
        }
        deploymentDefaults {
          replicaCount
          deploymentStrategy
          openToPublic
          revisionHistoryLimit
        }
        createdAt
        updatedAt
      }
    `,
    presetsFrgmt,
  );

  const filteredPresets = filterOutNullAndUndefined(presets);

  const baseColumns: BAIColumnType<DeploymentPresetNodeInList>[] = _.map(
    filterOutEmpty<BAIColumnType<DeploymentPresetNodeInList>>([
      {
        key: 'name',
        title: t('adminDeploymentPreset.Name'),
        dataIndex: 'name',
        sorter: isEnableSorter('name'),
        fixed: 'left' as const,
        render: (name: string, preset) => (
          <BAINameActionCell
            title={name}
            showActions="always"
            actions={[
              {
                key: 'edit',
                title: t('button.Edit'),
                icon: <SquarePenIcon />,
                onClick: () => onEdit?.(preset),
              },
              {
                key: 'delete',
                title: t('button.Delete'),
                icon: <Trash2 size="1em" />,
                type: 'danger' as const,
                onClick: () => onDelete?.(preset),
              },
            ]}
          />
        ),
      },
      {
        key: 'description',
        title: t('adminDeploymentPreset.Description'),
        dataIndex: 'description',
        defaultHidden: true,
        render: (desc: string | null) => desc || '-',
      },
      {
        key: 'runtime',
        title: t('adminDeploymentPreset.Runtime'),
        render: (__, record) => record.runtimeVariant?.name ?? '-',
      },
      {
        key: 'rank',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('adminDeploymentPreset.Rank')}
            <BAIQuestionIconWithTooltip
              title={t('adminDeploymentPreset.RankTooltip')}
            />
          </BAIFlex>
        ),
        dataIndex: 'rank',
        sorter: isEnableSorter('rank'),
        render: (rank: number | null | undefined) =>
          _.isNumber(rank) ? rank : '-',
      },
      {
        key: 'image',
        title: t('adminDeploymentPreset.Image'),
        render: (__, record) => {
          // `image` is null when the image no longer resolves, so fall back
          // to the raw imageId. Label is
          // "<canonicalName>@<architecture>" so admins can tell aarch64 and
          // x86_64 images apart.
          const identity = record.image?.identity;
          const label = identity
            ? identity.architecture
              ? `${identity.canonicalName}@${identity.architecture}`
              : identity.canonicalName
            : record.execution?.imageId;
          if (!label) return '-';
          return (
            <BAIText copyable ellipsis={{ tooltip: true }}>
              {label}
            </BAIText>
          );
        },
      },
      {
        key: 'startupCommand',
        title: t('adminDeploymentPreset.StartupCommand'),
        defaultHidden: true,
        onCell: () => ({ style: { maxWidth: 500 } }),
        render: (__, record) => {
          const startupCommand = record.execution?.startupCommand;
          return startupCommand ? (
            <BAIText code copyable ellipsis={{ tooltip: true }}>
              {startupCommand}
            </BAIText>
          ) : (
            '-'
          );
        },
      },
      {
        key: 'cluster',
        title: t('adminDeploymentPreset.Cluster'),
        defaultHidden: true,
        render: (__, record) => (
          <BAISessionClusterMode
            clusterMode={record.cluster?.clusterMode}
            clusterSize={record.cluster?.clusterSize}
          />
        ),
      },
      {
        key: 'replicaCount',
        title: t('adminDeploymentPreset.Replicas'),
        render: (__, record) => record.deploymentDefaults?.replicaCount ?? '-',
      },
      {
        key: 'strategy',
        title: t('adminDeploymentPreset.Strategy'),
        defaultHidden: true,
        render: (__, record) =>
          record.deploymentDefaults?.deploymentStrategy ?? '-',
      },
      {
        key: 'openToPublic',
        title: t('adminDeploymentPreset.OpenToPublic'),
        defaultHidden: true,
        render: (__, record) => (
          <BAIBooleanToken
            value={record.deploymentDefaults?.openToPublic ?? false}
            trueLabel={t('deployment.Public')}
            falseLabel={t('deployment.Private')}
          />
        ),
      },
      {
        key: 'revisionHistoryLimit',
        title: t('adminDeploymentPreset.RevisionHistoryLimit'),
        defaultHidden: true,
        render: (__, record) =>
          record.deploymentDefaults?.revisionHistoryLimit ?? '-',
      },
      {
        key: 'createdAt',
        title: t('general.CreatedAt'),
        dataIndex: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        render: (createdAt: string) =>
          createdAt ? dayjs(createdAt).format('YYYY-MM-DD HH:mm') : '-',
      },
      {
        key: 'updatedAt',
        title: t('general.ModifiedAt'),
        dataIndex: 'updatedAt',
        render: (updatedAt: string | null | undefined) =>
          updatedAt ? dayjs(updatedAt).format('YYYY-MM-DD HH:mm') : '-',
      },
      // DeploymentRevisionPreset carries no entityLabels field, so each row loads its own.
      isLabelable && {
        key: 'labels',
        title: t('entityLabel.Labels'),
        render: (_value: unknown, record: DeploymentPresetNodeInList) => (
          <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
            <BAIEntityLabelTargetCell
              entityType="deployment_preset"
              entityId={record.entityId}
              name={record.name}
              onLabelClick={onLabelClick}
            />
          </Suspense>
        ),
      },
    ]),
    (column) => {
      return disableSorter ? _.omit(column, 'sorter') : column;
    },
  );

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      rowKey="entityId"
      dataSource={filteredPresets}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availablePresetSorterValues)[number]) || null,
        );
      }}
      {...tableProps}
    />
  );
};

export default AdminDeploymentPresetTable;
