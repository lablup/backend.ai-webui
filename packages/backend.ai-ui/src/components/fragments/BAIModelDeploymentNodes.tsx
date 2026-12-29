import {
  BAIModelDeploymentNodesFragment$data,
  BAIModelDeploymentNodesFragment$key,
} from '../../__generated__/BAIModelDeploymentNodesFragment.graphql';
import type { BAIModelDeploymentNodes_modelDeployments$key } from '../../__generated__/BAIModelDeploymentNodes_modelDeployments.graphql';
import { filterOutEmpty, filterOutNullAndUndefined } from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useIsLabelableEntityType } from '../../hooks/useLabelableEntityTypes';
import BAIAlertIconWithTooltip from '../BAIAlertIconWithTooltip';
import BAIBooleanToken from '../BAIBooleanToken';
import BAIDeploymentStatusBadge, {
  BAIDeploymentStatus,
  getDeploymentPauseCause,
} from '../BAIDeploymentStatusBadge';
import BAIDoubleBadge from '../BAIDoubleBadge';
import BAIFlex from '../BAIFlex';
import BAIId from '../BAIId';
import BAIText from '../BAIText';
import {
  BAIColumnType,
  BAIColumnsType,
  BAINameActionCell,
  BAITable,
  BAITableProps,
} from '../Table';
import BAIDeploymentOwnerInfo from './BAIDeploymentOwnerInfo';
import BAIEntityLabelCell from './BAIEntityLabelCell';
import type { BAIEntityLabel } from './BAIEntityLabelTokens';
import BAIImageNodeSimpleTagV2 from './BAIImageNodeSimpleTagV2';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { CircleHelp } from 'lucide-react';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

export type ModelDeploymentNodeInList = NonNullable<
  BAIModelDeploymentNodesFragment$data[number]
>;

/**
 * Sortable column keys: the keys of the v2 `DeploymentOrderBy` input, so
 * callers pass the order string to `convertToV2OrderBy` as it is.
 */
export const availableDeploymentSorterKeys = [
  'name',
  'state',
  'createdAt',
  'updatedAt',
] as const;

export type DeploymentSorterKey =
  (typeof availableDeploymentSorterKeys)[number];

export const availableDeploymentSorterValues = [
  ...availableDeploymentSorterKeys,
  ...availableDeploymentSorterKeys.map((key) => `-${key}` as const),
] as const;

export type DeploymentOrderValue =
  (typeof availableDeploymentSorterValues)[number];

export interface BAIModelDeploymentNodesProps extends Omit<
  BAITableProps<ModelDeploymentNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  deploymentsFrgmt: BAIModelDeploymentNodesFragment$key;
  /**
   * The model deployments of the rows, matched by `entityId`. Fills the model
   * column (`-` without it) and adds the runtime variant column.
   */
  modelDeploymentsFrgmt?: BAIModelDeploymentNodes_modelDeployments$key;
  /** Rows whose model deployment could not be read; their model cell says so. */
  failedModelEntityIds?: ReadonlySet<string>;
  /** Adds the image and port columns; spread the fragment with `withImage: true`. */
  showImageColumns?: boolean;
  customizeColumns?: (
    baseColumns: BAIColumnsType<ModelDeploymentNodeInList>,
  ) => BAIColumnsType<ModelDeploymentNodeInList>;
  disableSorter?: boolean;
  onChangeOrder?: (
    order: (typeof availableDeploymentSorterValues)[number] | null,
  ) => void;
  /** Adds "Edit labels" to the Labels column's hover actions. */
  onEditLabels?: (deployment: ModelDeploymentNodeInList) => void;
  onLabelClick?: (label: BAIEntityLabel) => void;
  /** Shows the Labels column at the start; otherwise it starts hidden, revealed from the column settings. */
  showLabelsByDefault?: boolean;
}

const BAIModelDeploymentNodes: React.FC<BAIModelDeploymentNodesProps> = ({
  deploymentsFrgmt,
  modelDeploymentsFrgmt,
  failedModelEntityIds,
  showImageColumns = false,
  customizeColumns,
  disableSorter,
  onChangeOrder,
  onEditLabels,
  onLabelClick,
  showLabelsByDefault = false,
  ...tableProps
}) => {
  'use memo';
  const { t } = useBAIi18n();

  const isEnableSorter = (key: string) =>
    _.includes(availableDeploymentSorterKeys, key);
  const isLabelable = useIsLabelableEntityType('deployment');

  const deployments = useFragment<BAIModelDeploymentNodesFragment$key>(
    graphql`
      fragment BAIModelDeploymentNodesFragment on Deployment
      @relay(plural: true)
      @argumentDefinitions(
        # false skips what only the optional columns read.
        withDetails: { type: "Boolean", defaultValue: true }
        # true reads the image and the ports of the current revision.
        withImage: { type: "Boolean", defaultValue: false }
      ) {
        id
        entityId
        name
        state
        desiredState
        currentRevisionId
        replicaCount
        desiredReplicaCount
        createdAt
        updatedAt
        resourceGroup {
          id
          name
        }
        runningReplicas: replicas(filter: { state: { equals: RUNNING } }) {
          totalCount
        }
        projectId @include(if: $withDetails)
        project @include(if: $withDetails) {
          id
          name
        }
        domain @include(if: $withDetails) {
          id
          name
        }
        url @include(if: $withDetails)
        openToPublic @include(if: $withDetails)
        strategy @include(if: $withDetails)
        servingRevision: currentRevision @include(if: $withImage) {
          id
          image {
            id
            ...BAIImageNodeSimpleTagV2Fragment
          }
          ports {
            port
          }
        }
        currentRevision @include(if: $withDetails) {
          id
          revisionNumber
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100)
          @include(if: $withDetails) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        ...BAIDeploymentOwnerInfo_deployment
          @include(if: $withDetails)
          @alias(as: "ownerInfo")
      }
    `,
    deploymentsFrgmt,
  );

  const modelDeployments = useFragment(
    graphql`
      fragment BAIModelDeploymentNodes_modelDeployments on ModelDeployment
      @relay(plural: true) {
        entityId
        currentRevision {
          id
          modelMountConfig {
            vfolder {
              id
              name
            }
          }
          runtimeVariant {
            id
            name
          }
        }
      }
    `,
    modelDeploymentsFrgmt,
  );
  const modelRevisions = new Map(
    _.map(filterOutNullAndUndefined(modelDeployments), (item) => [
      item.entityId,
      item.currentRevision,
    ]),
  );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<ModelDeploymentNodeInList>>([
      {
        key: 'name',
        title: t('comp:BAIModelDeploymentNodes.Name'),
        fixed: 'left',
        required: true,
        dataIndex: 'name',
        sorter: isEnableSorter('name'),
        render: (_value, record) => (
          <BAINameActionCell title={record.name} showActions="always" />
        ),
      },
      {
        key: 'currentRevisionNumber',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:BAIModelDeploymentNodes.RevisionNumber')}
            <Tooltip
              content={t('comp:BAIModelDeploymentNodes.RevisionNumberTooltip')}
            >
              <Text color="placeholder" style={{ cursor: 'help' }}>
                <CircleHelp size="1em" />
              </Text>
            </Tooltip>
          </BAIFlex>
        ),
        render: (__, record) => {
          const revision = record.currentRevision;
          if (revision?.revisionNumber == null) {
            return <Text color="secondary">-</Text>;
          }
          return <Text>{`#${revision.revisionNumber}`}</Text>;
        },
      },
      {
        key: 'status',
        title: t('comp:BAIModelDeploymentNodes.Lifecycle'),
        dataIndex: 'state',
        sorter: isEnableSorter('state'),
        render: (__, record) => {
          const status = record.state;
          if (!status || status === '%future added value') {
            return '-';
          }
          // Paused: the user wants it running (`desiredState` READY) with no
          // replica. Autoscaling changes only `desiredReplicaCount`.
          const pauseCause =
            record.desiredState === 'READY'
              ? getDeploymentPauseCause(status, {
                  replicaCount: record.replicaCount,
                  desiredReplicaCount:
                    record.desiredReplicaCount ?? record.replicaCount,
                })
              : null;
          if (pauseCause) {
            return (
              <BAIDoubleBadge
                values={[
                  {
                    label: t('comp:BAIModelDeploymentNodes.Paused'),
                    variant: 'warning',
                  },
                  pauseCause === 'user'
                    ? t('comp:BAIModelDeploymentNodes.PausedByUser')
                    : t('comp:BAIModelDeploymentNodes.PausedByAutoScaling'),
                ]}
              />
            );
          }
          return (
            <BAIDeploymentStatusBadge status={status as BAIDeploymentStatus} />
          );
        },
      },
      {
        key: 'replicaSummary',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:BAIModelDeploymentNodes.ReplicaSummary')}
            <Tooltip
              content={t('comp:BAIModelDeploymentNodes.ReplicaSummaryTooltip')}
            >
              <Text color="placeholder" style={{ cursor: 'help' }}>
                <CircleHelp size="1em" />
              </Text>
            </Tooltip>
          </BAIFlex>
        ),
        render: (__, record) => {
          const running = record.runningReplicas?.totalCount ?? 0;
          const desired = record.desiredReplicaCount ?? record.replicaCount;
          return (
            <Text>
              {t('comp:BAIModelDeploymentNodes.HealthySummary', {
                healthy: running,
                total: desired,
              })}
            </Text>
          );
        },
      },
      {
        key: 'model',
        title: t('comp:BAIModelDeploymentNodes.Model'),
        render: (__, record) => {
          if (failedModelEntityIds?.has(record.entityId)) {
            return (
              <BAIAlertIconWithTooltip
                type="warning"
                title={t('comp:BAIModelDeploymentNodes.FailedToLoadModel')}
              />
            );
          }
          const modelName = modelRevisions.get(record.entityId)
            ?.modelMountConfig.vfolder?.name;
          if (!modelName) {
            return <Text color="secondary">-</Text>;
          }
          return (
            <BAIText
              ellipsis={{ tooltip: modelName }}
              style={{ maxWidth: 200 }}
            >
              {modelName}
            </BAIText>
          );
        },
      },
      !!modelDeploymentsFrgmt && {
        key: 'runtimeVariant',
        title: t('comp:BAIModelDeploymentNodes.RuntimeVariant'),
        render: (__, record) =>
          failedModelEntityIds?.has(record.entityId) ? (
            <BAIAlertIconWithTooltip
              type="warning"
              title={t('comp:BAIModelDeploymentNodes.FailedToLoadModel')}
            />
          ) : (
            (modelRevisions.get(record.entityId)?.runtimeVariant?.name ?? (
              <Text color="secondary">-</Text>
            ))
          ),
      },
      showImageColumns && {
        key: 'image',
        title: t('comp:BAIModelDeploymentNodes.Image'),
        render: (__, record) =>
          record.servingRevision?.image ? (
            <BAIImageNodeSimpleTagV2
              imageFrgmt={record.servingRevision.image}
              copyable={false}
            />
          ) : (
            <Text color="secondary">-</Text>
          ),
      },
      showImageColumns && {
        key: 'port',
        title: t('comp:BAIModelDeploymentNodes.Port'),
        render: (__, record) => {
          const ports = _.map(record.servingRevision?.ports, 'port');
          return ports.length > 0 ? (
            <Text>{ports.join(', ')}</Text>
          ) : (
            <Text color="secondary">-</Text>
          );
        },
      },
      {
        key: 'replicas',
        title: t('comp:BAIModelDeploymentNodes.Replicas'),
        defaultHidden: true,
        render: (__, record) => {
          const desired = record.desiredReplicaCount ?? record.replicaCount;
          if (!_.isNumber(desired)) {
            return '-';
          }
          return <span>{desired}</span>;
        },
      },
      {
        key: 'id',
        title: t('comp:BAIModelDeploymentNodes.DeploymentID'),
        defaultHidden: true,
        render: (__, record) => <BAIId uuid={record.entityId} copyable />,
      },
      {
        key: 'projectId',
        title: t('comp:BAIModelDeploymentNodes.Project'),
        defaultHidden: true,
        render: (__, record) => {
          const projectId = record.projectId;
          if (!projectId) {
            return <Text color="secondary">-</Text>;
          }
          const projectName = record.project?.name;
          if (!projectName) {
            return <BAIId uuid={projectId} copyable />;
          }
          return (
            <>
              <BAIText
                ellipsis={{ tooltip: projectName }}
                style={{ maxWidth: 160 }}
              >
                {projectName}
              </BAIText>
              &nbsp;
              <Text color="secondary">
                (<BAIId uuid={projectId} copyable type="secondary" />)
              </Text>
            </>
          );
        },
      },
      {
        key: 'domainName',
        title: t('comp:BAIModelDeploymentNodes.DomainName'),
        defaultHidden: true,
        render: (__, record) => {
          const domain = record.domain?.name;
          return domain ? (
            <Text>{domain}</Text>
          ) : (
            <Text color="secondary">-</Text>
          );
        },
      },
      {
        key: 'resourceGroup',
        title: t('comp:BAIModelDeploymentNodes.ResourceGroup'),
        defaultHidden: true,
        render: (__, record) => {
          const resourceGroup = record.resourceGroup?.name;
          return resourceGroup ? (
            <Text>{resourceGroup}</Text>
          ) : (
            <Text color="secondary">-</Text>
          );
        },
      },
      {
        key: 'currentRevisionId',
        title: t('comp:BAIModelDeploymentNodes.CurrentRevisionID'),
        defaultHidden: true,
        render: (__, record) =>
          record.currentRevisionId ? (
            <BAIText
              copyable
              ellipsis={{ tooltip: true }}
              monospace
              style={{ maxWidth: 160 }}
            >
              {record.currentRevisionId}
            </BAIText>
          ) : (
            '-'
          ),
      },
      {
        key: 'openToPublic',
        title: t('comp:BAIModelDeploymentNodes.OpenToPublic'),
        defaultHidden: true,
        render: (__, record) => (
          <BAIBooleanToken value={record.openToPublic ?? false} />
        ),
      },
      {
        key: 'endpointUrl',
        title: t('comp:BAIModelDeploymentNodes.EndpointURL'),
        defaultHidden: true,
        render: (__, record) => {
          const url = record.url;
          if (!url) {
            return <Text color="secondary">-</Text>;
          }
          return (
            <BAIText
              copyable
              ellipsis={{ tooltip: url }}
              style={{ maxWidth: 240 }}
            >
              {url}
            </BAIText>
          );
        },
      },
      {
        key: 'strategyType',
        title: t('comp:BAIModelDeploymentNodes.StrategyType'),
        defaultHidden: true,
        render: (__, record) => {
          return record.strategy || '-';
        },
      },
      {
        key: 'owner',
        title: t('comp:BAIModelDeploymentNodes.Owner'),
        defaultHidden: true,
        render: (__, record) => (
          <BAIDeploymentOwnerInfo deploymentFrgmt={record.ownerInfo} />
        ),
      },
      {
        key: 'updatedAt',
        title: t('comp:BAIModelDeploymentNodes.UpdatedAt'),
        defaultHidden: true,
        dataIndex: 'updatedAt',
        sorter: isEnableSorter('updatedAt'),
        render: (_, record) =>
          record.updatedAt ? dayjs(record.updatedAt).format('lll') : '-',
      },
      {
        key: 'createdAt',
        title: t('comp:BAIModelDeploymentNodes.CreatedAt'),
        dataIndex: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        defaultSortOrder: 'descend',
        render: (_, record) =>
          record.createdAt ? dayjs(record.createdAt).format('lll') : '-',
      },
      isLabelable && {
        key: 'labels',
        title: t('comp:BAIEntityLabelTokens.Labels'),
        defaultHidden: !showLabelsByDefault,
        render: (__, record) => (
          <BAIEntityLabelCell
            entityLabelsFrgmt={record.entityLabels}
            onEdit={onEditLabels ? () => onEditLabels(record) : undefined}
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
    <BAITable<ModelDeploymentNodeInList>
      scroll={{ x: 'max-content' }}
      resizable
      rowKey="id"
      size="small"
      dataSource={filterOutNullAndUndefined(deployments)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          order
            ? (order as (typeof availableDeploymentSorterValues)[number])
            : null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAIModelDeploymentNodes;
