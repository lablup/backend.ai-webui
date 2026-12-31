/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentPresetTableFragment$data,
  AdminDeploymentPresetTableFragment$key,
} from '../../../__generated__/AdminDeploymentPresetTableFragment.graphql';
import { AdminPresetIngressFrontends } from '../../../components/PresetIngressFrontends';
import {
  type BAIEntityLabel,
  BAIColumnType,
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIFlex,
  BAINameActionCell,
  BAIQuestionIconWithTooltip,
  BAISessionClusterMode,
  BAITable,
  BAITableProps,
  BAIText,
  BAISkeleton,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useIsLabelableEntityType,
  useReloadEntityLabels,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2, SquarePenIcon } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type DeploymentPresetNodeInList = NonNullable<
  AdminDeploymentPresetTableFragment$data[number]
>;

const availablePresetSorterKeys = ['name', 'rank', 'createdAt'] as const;

export const availablePresetSorterValues = [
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
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('deployment_preset');
  const reloadEntityLabels = useReloadEntityLabels();
  const [labelingPreset, setLabelingPreset] =
    useState<DeploymentPresetNodeInList | null>(null);

  const presets = useFragment(
    graphql`
      fragment AdminDeploymentPresetTableFragment on DeploymentRevisionPreset
      @relay(plural: true) {
        id
        entityId
        name @required(action: NONE)
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        description
        rank
        runtimeVariantId
        runtimeVariant {
          id
          name
        }
        clusterMode
        clusterSize
        startupCommand
        imageId
        image {
          id
          name
          architecture
        }
        deploymentDefaults {
          replicaCount
          strategy
          ingressFrontends {
            targetPort
            ingressGatewayGroupId
          }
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
          const image = record.image;
          const label = image
            ? image.architecture
              ? `${image.name}@${image.architecture}`
              : image.name
            : record.imageId;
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
          const startupCommand = record.startupCommand;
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
            clusterMode={record.clusterMode}
            clusterSize={record.clusterSize}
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
        render: (__, record) => record.deploymentDefaults?.strategy ?? '-',
      },
      {
        key: 'ingressFrontends',
        title: t('ingressGatewayGroup.IngressGatewayGroup'),
        defaultHidden: true,
        render: (__, record) => (
          <Suspense fallback={<BAISkeleton variant="input" />}>
            <AdminPresetIngressFrontends
              frontends={record.deploymentDefaults?.ingressFrontends}
            />
          </Suspense>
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
      isLabelable && {
        key: 'labels',
        title: t('entityLabel.Labels'),
        render: (_value: unknown, record: DeploymentPresetNodeInList) => (
          <BAIEntityLabelCell
            entityLabelsFrgmt={record.entityLabels}
            onEdit={() => setLabelingPreset(record)}
            onLabelClick={onLabelClick}
          />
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
    <>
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
      <BAIEntityLabelSettingModal
        open={!!labelingPreset}
        entityType="deployment_preset"
        targets={
          labelingPreset
            ? [
                {
                  entityId: labelingPreset.entityId,
                  name: labelingPreset.name,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingPreset?.entityLabels}
        onRequestClose={(success) => {
          if (success && labelingPreset) reloadEntityLabels(labelingPreset.id);
          setLabelingPreset(null);
        }}
      />
    </>
  );
};

export default AdminDeploymentPresetTable;
