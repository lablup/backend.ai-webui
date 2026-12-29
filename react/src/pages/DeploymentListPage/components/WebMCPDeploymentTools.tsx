/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { WebMCPDeploymentTools_deployments$key } from '../../../__generated__/WebMCPDeploymentTools_deployments.graphql';
import type { WebMCPDeploymentTools_modelDeployments$key } from '../../../__generated__/WebMCPDeploymentTools_modelDeployments.graphql';
import {
  createCurrentItemTool,
  openedItem,
  usePageReadTools,
  viewStateResult,
  visibleRowsResult,
  type PageToolColumn,
  type PageToolRow,
  type ViewParamValue,
} from '../../../helper/webmcpPageTools';
import {
  filterOutNullAndUndefined,
  useBAIWebMCPActive,
  useWebMCPTool,
  type BAITableColumnOverrideRecord,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

/** The columns `DeploymentListPage` lets `BAIModelDeploymentNodes` render. */
export const DEPLOYMENT_TOOL_COLUMNS: ReadonlyArray<PageToolColumn> = [
  { key: 'name', fields: ['name'], required: true },
  { key: 'status', fields: ['status'] },
  { key: 'endpointUrl', fields: ['endpointUrl'] },
  { key: 'openToPublic', fields: ['openToPublic'] },
  {
    key: 'replicaSummary',
    fields: ['runningReplicas', 'desiredReplicas'],
  },
  { key: 'model', fields: ['modelFolder'] },
  { key: 'currentRevisionNumber', fields: ['revisionNumber'] },
  { key: 'createdAt', fields: ['createdAt'] },
  { key: 'updatedAt', fields: ['updatedAt'], defaultHidden: true },
  { key: 'resourceGroup', fields: ['resourceGroup'], defaultHidden: true },
];

const DEPLOYMENT_ROW_FIELDS =
  'Row fields: id (deployment UUID), name, revisionNumber, status, runningReplicas, desiredReplicas, modelFolder, createdAt, endpointUrl, updatedAt, openToPublic, resourceGroup.';

/** `/deployments/<id>` next to the list's own path. */
const detailPath = (listPathname: string, id: string): string =>
  `${listPathname.replace(/\/$/, '')}/${encodeURIComponent(id)}`;

export interface WebMCPDeploymentListToolsProps {
  deploymentsFrgmt: WebMCPDeploymentTools_deployments$key;
  /** The model deployments of the rows, on the model tab. */
  modelDeploymentsFrgmt?: WebMCPDeploymentTools_modelDeployments$key;
  columnOverrides?: BAITableColumnOverrideRecord | null;
  page: number;
  pageSize: number;
  total?: number | null;
  /** The rows are still those of the previous view. */
  pending?: boolean;
  /** The list's URL params (`tab`, `statusCategory`, `filter`, `order`). */
  viewParams: Readonly<Record<string, ViewParamValue>>;
  /** UUID of the deployment whose settings modal is open. */
  editingDeploymentId?: string | null;
}

const DeploymentListToolsRegistrar: React.FC<
  WebMCPDeploymentListToolsProps
> = ({
  deploymentsFrgmt,
  modelDeploymentsFrgmt,
  columnOverrides,
  page,
  pageSize,
  total,
  pending,
  viewParams,
  editingDeploymentId,
}) => {
  'use memo';
  const { pathname } = useLocation();

  const deployments = useFragment(
    graphql`
      fragment WebMCPDeploymentTools_deployments on Deployment
      @relay(plural: true) {
        entityId
        name
        state
        createdAt
        updatedAt
        url
        openToPublic
        replicaCount
        desiredReplicaCount
        resourceGroup {
          name
        }
        runningReplicas: replicas(filter: { state: { equals: RUNNING } }) {
          totalCount
        }
        currentRevision {
          revisionNumber
        }
      }
    `,
    deploymentsFrgmt,
  );

  const modelDeployments = useFragment(
    graphql`
      fragment WebMCPDeploymentTools_modelDeployments on ModelDeployment
      @relay(plural: true) {
        entityId
        currentRevision {
          modelMountConfig {
            vfolder {
              name
            }
          }
        }
      }
    `,
    modelDeploymentsFrgmt,
  );
  const modelFolders = new Map(
    _.map(filterOutNullAndUndefined(modelDeployments), (item) => [
      item.entityId,
      item.currentRevision?.modelMountConfig.vfolder?.name,
    ]),
  );

  const rows: Array<PageToolRow> = _.map(
    filterOutNullAndUndefined(deployments),
    (deployment) => ({
      id: deployment.entityId,
      name: deployment.name,
      revisionNumber: deployment.currentRevision?.revisionNumber ?? null,
      status: deployment.state,
      runningReplicas: deployment.runningReplicas.totalCount,
      desiredReplicas:
        deployment.desiredReplicaCount ?? deployment.replicaCount,
      modelFolder: modelFolders.get(deployment.entityId) ?? null,
      createdAt: deployment.createdAt,
      endpointUrl: deployment.url ?? null,
      updatedAt: deployment.updatedAt,
      openToPublic: deployment.openToPublic,
      resourceGroup: deployment.resourceGroup?.name ?? null,
    }),
  );
  const list = visibleRowsResult({
    rows,
    columns: DEPLOYMENT_TOOL_COLUMNS,
    columnOverrides,
    page,
    pageSize,
    total,
    pending,
  });
  const openedId = editingDeploymentId ?? null;

  usePageReadTools({
    noun: 'deployment',
    plural: 'deployments',
    rowFields: DEPLOYMENT_ROW_FIELDS,
    currentMeaning:
      'on the list, the deployment whose settings modal is open; path opens its detail page',
    readRows: () => list,
    readViewState: () =>
      viewStateResult(
        pathname,
        { ...viewParams, current: page, pageSize },
        pending,
      ),
    readCurrent: () =>
      openedItem(list.rows, openedId, detailPath(pathname, openedId ?? '')),
  });

  return null;
};

/**
 * `bai_list_visible_deployment`, `bai_get_deployment_filter` and
 * `bai_get_current_deployment` for the deployment list (ADR 0025).
 */
const WebMCPDeploymentListTools: React.FC<WebMCPDeploymentListToolsProps> = (
  props,
) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <DeploymentListToolsRegistrar {...props} /> : null;
};

export default WebMCPDeploymentListTools;

/** The scalars `DeploymentDetailPage` renders for the deployment it shows. */
export interface ViewedDeployment {
  id: string;
  name: string | null;
  status: string | null;
  projectId: string | null;
  projectName: string | null;
  endpointUrl: string | null;
  openToPublic: boolean | null;
  runningReplicas: number;
  desiredReplicas: number;
}

const DeploymentDetailToolsRegistrar: React.FC<{
  deployment: ViewedDeployment;
}> = ({ deployment }) => {
  'use memo';
  const { pathname } = useLocation();
  useWebMCPTool(
    createCurrentItemTool({
      noun: 'deployment',
      currentMeaning:
        'the deployment shown on this detail page (fields: id, name, status, projectId, projectName, endpointUrl, openToPublic, runningReplicas, desiredReplicas)',
      readCurrent: () => ({ ...deployment, path: pathname }),
    }),
  );
  return null;
};

/** `bai_get_current_deployment` on `/deployments/<id>`, where the deployment is the page. */
export const WebMCPDeploymentDetailTools: React.FC<{
  deployment: ViewedDeployment;
}> = (props) => {
  'use memo';
  const isActive = useBAIWebMCPActive();
  return isActive ? <DeploymentDetailToolsRegistrar {...props} /> : null;
};
