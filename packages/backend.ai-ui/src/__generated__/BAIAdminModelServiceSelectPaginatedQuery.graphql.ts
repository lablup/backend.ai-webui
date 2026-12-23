/**
 * @generated SignedSource<<66abd2a04c22d67f194f7e15ba79e530>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ReplicaState = "CREATING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type ReplicaTraffic = "ACTIVE" | "INACTIVE" | "%future added value";
export type AdminDeploymentFilter = {
  AND?: ReadonlyArray<AdminDeploymentFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminDeploymentFilter> | null | undefined;
  OR?: ReadonlyArray<AdminDeploymentFilter> | null | undefined;
  agents?: DeploymentAgentRelationFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  desiredReplicaCount?: IntFilter | null | undefined;
  desiredState?: DeploymentDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  managedBy?: DeploymentManagerEnumFilter | null | undefined;
  name?: StringFilter | null | undefined;
  openToPublic?: boolean | null | undefined;
  ownerId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaCount?: IntFilter | null | undefined;
  replicas?: ReplicaRelationFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  revisions?: DeploymentRevisionRelationFilter | null | undefined;
  state?: DeploymentStateEnumFilter | null | undefined;
  strategy?: StringFilter | null | undefined;
  tags?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  url?: StringFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type DeploymentDesiredStateEnumFilter = {
  equals?: DeploymentDesiredState | null | undefined;
  in?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
  notEquals?: DeploymentDesiredState | null | undefined;
  notIn?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
};
export type DeploymentStateEnumFilter = {
  equals?: DeploymentState | null | undefined;
  in?: ReadonlyArray<DeploymentState> | null | undefined;
  notEquals?: DeploymentState | null | undefined;
  notIn?: ReadonlyArray<DeploymentState> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type DeploymentManagerEnumFilter = {
  equals?: DeploymentManager | null | undefined;
  in?: ReadonlyArray<DeploymentManager> | null | undefined;
  notEquals?: DeploymentManager | null | undefined;
  notIn?: ReadonlyArray<DeploymentManager> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type DeploymentRevisionRelationFilter = {
  every?: DeploymentRevisionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DeploymentRevisionFilter | null | undefined;
  some?: DeploymentRevisionFilter | null | undefined;
};
export type DeploymentRevisionFilter = {
  clusterMode?: ClusterModeEnumFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  imageId?: UUIDFilter | null | undefined;
  modelVfolderId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  revisionNumber?: IntFilter | null | undefined;
  revisionPresetId?: UUIDFilter | null | undefined;
  runtimeVariantId?: UUIDFilter | null | undefined;
};
export type ClusterModeEnumFilter = {
  equals?: ClusterMode | null | undefined;
  in?: ReadonlyArray<ClusterMode> | null | undefined;
  notEquals?: ClusterMode | null | undefined;
  notIn?: ReadonlyArray<ClusterMode> | null | undefined;
};
export type ReplicaRelationFilter = {
  every?: ReplicaFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ReplicaFilter | null | undefined;
  some?: ReplicaFilter | null | undefined;
};
export type ReplicaFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  healthState?: StringFilter | null | undefined;
  replicaGroupId?: UUIDFilter | null | undefined;
  revisionId?: UUIDFilter | null | undefined;
  sessionId?: UUIDFilter | null | undefined;
  state?: ReplicaStateEnumFilter | null | undefined;
  traffic?: ReplicaTrafficEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type ReplicaStateEnumFilter = {
  equals?: ReplicaState | null | undefined;
  in?: ReadonlyArray<ReplicaState> | null | undefined;
  notEquals?: ReplicaState | null | undefined;
  notIn?: ReadonlyArray<ReplicaState> | null | undefined;
};
export type ReplicaTrafficEnumFilter = {
  equals?: ReplicaTraffic | null | undefined;
  in?: ReadonlyArray<ReplicaTraffic> | null | undefined;
  notEquals?: ReplicaTraffic | null | undefined;
  notIn?: ReadonlyArray<ReplicaTraffic> | null | undefined;
};
export type DeploymentAgentRelationFilter = {
  every?: DeploymentAgentFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DeploymentAgentFilter | null | undefined;
  some?: DeploymentAgentFilter | null | undefined;
};
export type DeploymentAgentFilter = {
  agentId?: UUIDFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type DeploymentOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  terminatedAt?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type BAIAdminModelServiceSelectPaginatedQuery$variables = {
  filter?: AdminDeploymentFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<DeploymentOrderBy> | null | undefined;
};
export type BAIAdminModelServiceSelectPaginatedQuery$data = {
  readonly adminDeployments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type BAIAdminModelServiceSelectPaginatedQuery = {
  response: BAIAdminModelServiceSelectPaginatedQuery$data;
  variables: BAIAdminModelServiceSelectPaginatedQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "filter",
        "variableName": "filter"
      },
      {
        "kind": "Variable",
        "name": "limit",
        "variableName": "limit"
      },
      {
        "kind": "Variable",
        "name": "offset",
        "variableName": "offset"
      },
      {
        "kind": "Variable",
        "name": "orderBy",
        "variableName": "orderBy"
      }
    ],
    "concreteType": "DeploymentPage",
    "kind": "LinkedField",
    "name": "adminDeployments",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIAdminModelServiceSelectPaginatedQuery",
    "selections": (v4/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIAdminModelServiceSelectPaginatedQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "7629aeab9f30a315b4145546a089a2e4",
    "id": null,
    "metadata": {},
    "name": "BAIAdminModelServiceSelectPaginatedQuery",
    "operationKind": "query",
    "text": "query BAIAdminModelServiceSelectPaginatedQuery(\n  $offset: Int!\n  $limit: Int!\n  $filter: AdminDeploymentFilter\n  $orderBy: [DeploymentOrderBy!]\n) {\n  adminDeployments(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b27ff115d9ccca652fdb9d2ac89a6a1f";

export default node;
