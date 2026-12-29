/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelDeploymentScope } from '../../../__generated__/useModelDeploymentsOfRowsQuery.graphql';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { useModelDeploymentsOfRows } from '../useModelDeploymentsOfRows';
import { Badge } from '@lablup/ui-common/Badge';
import {
  BAIModelDeploymentNodes,
  BAINameActionCell,
  type DeploymentOrderValue,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

/** A deployment row with the counts the health column reads. */
export type DeploymentHealthNode = React.ComponentProps<
  typeof BAIModelDeploymentNodes
>['deploymentsFrgmt'][number] & {
  readonly id: string;
  readonly entityId: string;
  readonly managedBy?: string | null;
  readonly desiredReplicaCount?: number | null;
  readonly healthyReplicas?: { readonly totalCount: number } | null;
};

export interface DeploymentHealthTableProps {
  nodes: ReadonlyArray<DeploymentHealthNode>;
  /** The scope the rows were read with. */
  scope: ModelDeploymentScope;
  fetchKey?: string;
  total: number;
  loading: boolean;
  pagination: {
    pageSize: number;
    current: number;
    onChange: (current: number, pageSize: number) => void;
  };
  order: DeploymentOrderValue | null;
  onChangeOrder: (order: DeploymentOrderValue | null) => void;
  /** The card's column picks; the table's settings button edits them. */
  columnOverrides?: BAITableColumnOverrideRecord;
  onColumnOverridesChange?: (overrides: BAITableColumnOverrideRecord) => void;
}

/** Shown on a new card; every other deployment column starts hidden in the column settings. */
const DEFAULT_COLUMN_KEYS = ['name', 'status', 'replicaSummary', 'health'];

/** Columns that read the fields `BAIModelDeploymentNodesFragment` fetches only `withDetails`. */
export const DETAIL_COLUMN_KEYS = [
  'currentRevisionNumber',
  'model',
  'projectId',
  'openToPublic',
  'endpointUrl',
  'domainName',
  'strategyType',
  'owner',
  'labels',
];

/** True when a column that needs the deployment details is shown. */
export const needsDeploymentDetails = (
  overrides: BAITableColumnOverrideRecord | undefined,
) => DETAIL_COLUMN_KEYS.some((key) => overrides?.[key]?.hidden === false);

/** Deployments with their status, replica summary and a healthy-replica badge; names open the deployment. */
const DeploymentHealthTable: React.FC<DeploymentHealthTableProps> = ({
  nodes,
  scope,
  fetchKey,
  total,
  loading,
  pagination,
  order,
  onChangeOrder,
  columnOverrides,
  onColumnOverridesChange,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const { modelDeployments, failedIds } = useModelDeploymentsOfRows({
    scope,
    rows: nodes,
    // The model column starts hidden on this card.
    enabled: columnOverrides?.model?.hidden === false,
    fetchKey,
  });
  const healthById = new Map(
    nodes.map((node) => [
      node.id,
      {
        healthy: node.healthyReplicas?.totalCount ?? 0,
        desired: node.desiredReplicaCount ?? 0,
      },
    ]),
  );
  return (
    <BAIModelDeploymentNodes
      deploymentsFrgmt={nodes}
      modelDeploymentsFrgmt={modelDeployments}
      failedModelEntityIds={failedIds}
      loading={loading}
      order={order}
      onChangeOrder={onChangeOrder}
      customizeColumns={(base) => {
        // The runtime variant column comes with the model; this card has none.
        const shared = base.filter((column) => column.key !== 'runtimeVariant');
        const columns = shared.map((column) => ({
          ...column,
          defaultHidden: !DEFAULT_COLUMN_KEYS.includes(String(column.key)),
          ...(column.key === 'name'
            ? {
                render: (
                  _value: unknown,
                  record: { entityId: string; name: string },
                ) => (
                  <BAINameActionCell
                    title={record.name}
                    to={`${buildProjectPath('deployments')}/${record.entityId}`}
                  />
                ),
              }
            : {}),
        }));
        const healthColumn = {
          key: 'health',
          title: t('dashboard.card.ReplicaHealth'),
          render: (_value: unknown, record: { id: string }) => {
            const health = healthById.get(record.id);
            if (!health || health.desired === 0) return '-';
            const isHealthy = health.healthy >= health.desired;
            return (
              <Badge
                variant={isHealthy ? 'success' : 'warning'}
                label={
                  isHealthy
                    ? t('dashboard.card.Healthy')
                    : t('dashboard.card.Unhealthy')
                }
              />
            );
          },
        };
        // Health sits right after the replica summary it qualifies.
        const summaryIndex = columns.findIndex(
          (column) => column.key === 'replicaSummary',
        );
        return [
          ...columns.slice(0, summaryIndex + 1),
          healthColumn,
          ...columns.slice(summaryIndex + 1),
        ];
      }}
      tableSettings={
        onColumnOverridesChange
          ? {
              columnOverrides: columnOverrides ?? {},
              onColumnOverridesChange,
            }
          : undefined
      }
      pagination={{ ...pagination, total }}
    />
  );
};

export default DeploymentHealthTable;
