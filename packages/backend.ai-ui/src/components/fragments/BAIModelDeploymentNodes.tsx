import {
  BAIModelDeploymentNodesFragment$data,
  BAIModelDeploymentNodesFragment$key,
} from '../../__generated__/BAIModelDeploymentNodesFragment.graphql';
import { filterOutEmpty, filterOutNullAndUndefined } from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useIsLabelableEntityType } from '../../hooks/useLabelableEntityTypes';
import BAIBooleanToken from '../BAIBooleanToken';
import BAIDeploymentStatusBadge, {
  BAIDeploymentStatus,
  getDeploymentPauseCause,
} from '../BAIDeploymentStatusBadge';
import BAIDoubleBadge from '../BAIDoubleBadge';
import BAIFlex from '../BAIFlex';
import BAIId from '../BAIId';
import BAILink from '../BAILink';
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
 * Sortable column keys, in the same camelCase form every other table uses
 * (see `AdminDeploymentPresetTable`). A sortable column's `dataIndex` matches
 * an entry here, and callers bridge these strings to the server
 * `DeploymentOrderField` enum with the shared `convertToOrderBy` helper
 * (`createdAt` → `CREATED_AT`, `resourceGroup` → `RESOURCE_GROUP`, …). `updatedAt` is
 * intentionally omitted because the server enum does not include it.
 */
export const availableDeploymentSorterKeys = [
  'name',
  'createdAt',
  'project',
  'resourceGroup',
  'desiredReplicas',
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
      fragment BAIModelDeploymentNodesFragment on ModelDeployment
      @relay(plural: true)
      @argumentDefinitions(
        # false skips what only the optional columns read.
        withDetails: { type: "Boolean", defaultValue: true }
      ) {
        id
        entityId
        currentRevisionId
        metadata {
          projectId
          domainName
          name
          status
          createdAt
          updatedAt
          resourceGroupName
          projectV2 @include(if: $withDetails) {
            basicInfo {
              name
            }
            id
          }
        }
        networkAccess @include(if: $withDetails) {
          endpointUrl
          preferredDomainName
          openToPublic
        }
        defaultDeploymentStrategy @include(if: $withDetails) {
          type
        }
        replicaState {
          replicaCount
          desiredReplicaCount
        }
        runningReplicas: replicas(filter: { status: { equals: RUNNING } }) {
          count
        }
        currentRevision @include(if: $withDetails) {
          id
          revisionNumber
          modelMountConfig {
            vfolder {
              id
              name
            }
          }
        }
        entityLabels(limit: 100) @include(if: $withDetails) {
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
          <BAINameActionCell
            title={record.metadata?.name ?? '-'}
            showActions="always"
          />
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
        dataIndex: ['metadata', 'status'],
        render: (__, record) => {
          const status = record.metadata?.status;
          if (!status || status === '%future added value') {
            return '-';
          }
          const pauseCause = getDeploymentPauseCause(
            status,
            record.replicaState,
          );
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
        dataIndex: 'desiredReplicas',
        sorter: isEnableSorter('desiredReplicas'),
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
          const running = record.runningReplicas?.count ?? 0;
          const desired = record.replicaState?.desiredReplicaCount ?? 0;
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
          const modelName =
            record.currentRevision?.modelMountConfig?.vfolder?.name ?? null;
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
      {
        key: 'replicas',
        title: t('comp:BAIModelDeploymentNodes.Replicas'),
        defaultHidden: true,
        dataIndex: 'desiredReplicas',
        sorter: isEnableSorter('desiredReplicas'),
        render: (__, record) => {
          const desired = record.replicaState?.desiredReplicaCount;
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
        dataIndex: 'project',
        sorter: isEnableSorter('project'),
        render: (__, record) => {
          const projectId = record.metadata?.projectId;
          if (!projectId) {
            return <Text color="secondary">-</Text>;
          }
          const projectName = record.metadata?.projectV2?.basicInfo?.name;
          if (!projectName) {
            return <BAIId globalId={projectId} copyable />;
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
                (<BAIId globalId={projectId} copyable type="secondary" />)
              </Text>
            </>
          );
        },
      },
      {
        key: 'domainName',
        title: t('comp:BAIModelDeploymentNodes.DomainName'),
        defaultHidden: true,
        dataIndex: 'domain',
        sorter: isEnableSorter('domain'),
        render: (__, record) => {
          const domain = record.metadata?.domainName;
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
        dataIndex: 'resourceGroup',
        sorter: isEnableSorter('resourceGroup'),
        render: (__, record) => {
          const resourceGroup = record.metadata?.resourceGroupName;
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
          <BAIBooleanToken
            value={record.networkAccess?.openToPublic ?? false}
          />
        ),
      },
      {
        key: 'endpointUrl',
        title: t('comp:BAIModelDeploymentNodes.EndpointURL'),
        defaultHidden: true,
        render: (__, record) => {
          const url = record.networkAccess?.endpointUrl;
          if (!url) {
            return <Text color="secondary">-</Text>;
          }
          return (
            <BAIText copyable={{ text: url }} style={{ maxWidth: 240 }}>
              <BAILink href={url} target="_blank" rel="noreferrer" ellipsis>
                {url}
              </BAILink>
            </BAIText>
          );
        },
      },
      {
        key: 'preferredDomainName',
        title: t('comp:BAIModelDeploymentNodes.PreferredDomainName'),
        defaultHidden: true,
        render: (__, record) =>
          record.networkAccess?.preferredDomainName ?? '-',
      },
      {
        key: 'strategyType',
        title: t('comp:BAIModelDeploymentNodes.StrategyType'),
        defaultHidden: true,
        render: (__, record) => {
          const type = record.defaultDeploymentStrategy?.type;
          if (!type || type === '%future added value') {
            return '-';
          }
          return type;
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
          record.metadata?.updatedAt
            ? dayjs(record.metadata.updatedAt).format('lll')
            : '-',
      },
      {
        key: 'createdAt',
        title: t('comp:BAIModelDeploymentNodes.CreatedAt'),
        dataIndex: 'createdAt',
        sorter: isEnableSorter('createdAt'),
        defaultSortOrder: 'descend',
        render: (_, record) =>
          record.metadata?.createdAt
            ? dayjs(record.metadata.createdAt).format('lll')
            : '-',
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
