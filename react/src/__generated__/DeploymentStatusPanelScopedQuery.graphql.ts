/**
 * @generated SignedSource<<66719171492a76eb954631682358b2ea>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ReplicaState = "CREATING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type ReplicaTraffic = "ACTIVE" | "INACTIVE" | "%future added value";
export type DeploymentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedDeploymentFilter = {
  AND?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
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
export type DeploymentStatusPanelScopedQuery$variables = {
  filter: ScopedDeploymentFilter;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<DeploymentOrderBy> | null | undefined;
  scope: DeploymentScope;
  withDetails: boolean;
};
export type DeploymentStatusPanelScopedQuery$data = {
  readonly deployments: Result<{
    readonly items: ReadonlyArray<{
      readonly desiredReplicaCount: number | null | undefined;
      readonly healthyReplicas: {
        readonly totalCount: number;
      };
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodesFragment">;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type DeploymentStatusPanelScopedQuery = {
  response: DeploymentStatusPanelScopedQuery$data;
  variables: DeploymentStatusPanelScopedQuery$variables;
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
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withDetails"
},
v6 = [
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
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredReplicaCount",
  "storageKey": null
},
v10 = [
  (v7/*: any*/)
],
v11 = {
  "alias": "healthyReplicas",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "healthState": {
          "iEquals": "healthy"
        }
      }
    }
  ],
  "concreteType": "ReplicaPage",
  "kind": "LinkedField",
  "name": "replicas",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": "replicas(filter:{\"healthState\":{\"iEquals\":\"healthy\"}})"
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v13 = [
  (v8/*: any*/),
  (v12/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentStatusPanelScopedQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "deployments",
          "args": (v6/*: any*/),
          "concreteType": "DeploymentPage",
          "kind": "LinkedField",
          "name": "scopedDeployments",
          "plural": false,
          "selections": [
            (v7/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Deployment",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v8/*: any*/),
                (v9/*: any*/),
                (v11/*: any*/),
                {
                  "args": [
                    {
                      "kind": "Variable",
                      "name": "withDetails",
                      "variableName": "withDetails"
                    }
                  ],
                  "kind": "FragmentSpread",
                  "name": "BAIModelDeploymentNodesFragment"
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentStatusPanelScopedQuery",
    "selections": [
      {
        "alias": "deployments",
        "args": (v6/*: any*/),
        "concreteType": "DeploymentPage",
        "kind": "LinkedField",
        "name": "scopedDeployments",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "state",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "currentRevisionId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "replicaCount",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": (v13/*: any*/),
                "storageKey": null
              },
              {
                "alias": "runningReplicas",
                "args": [
                  {
                    "kind": "Literal",
                    "name": "filter",
                    "value": {
                      "state": {
                        "equals": "RUNNING"
                      }
                    }
                  }
                ],
                "concreteType": "ReplicaPage",
                "kind": "LinkedField",
                "name": "replicas",
                "plural": false,
                "selections": (v10/*: any*/),
                "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}})"
              },
              {
                "condition": "withDetails",
                "kind": "Condition",
                "passingValue": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "projectId",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Project",
                    "kind": "LinkedField",
                    "name": "project",
                    "plural": false,
                    "selections": (v13/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": (v13/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "url",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "openToPublic",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "strategy",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "DeploymentRevision",
                    "kind": "LinkedField",
                    "name": "currentRevision",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "revisionNumber",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelMountConfig",
                        "kind": "LinkedField",
                        "name": "modelMountConfig",
                        "plural": false,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": (v13/*: any*/),
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": [
                      {
                        "kind": "Literal",
                        "name": "limit",
                        "value": 100
                      },
                      {
                        "kind": "Literal",
                        "name": "orderBy",
                        "value": [
                          {
                            "key": "ASC"
                          }
                        ]
                      }
                    ],
                    "concreteType": "EntityLabelPage",
                    "kind": "LinkedField",
                    "name": "entityLabels",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "EntityLabel",
                        "kind": "LinkedField",
                        "name": "items",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "key",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "value",
                            "storageKey": null
                          },
                          (v8/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "fieldId",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "creator",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "email",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "username",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "fullName",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ]
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f8c009172741d450e8754ae14473378e",
    "id": null,
    "metadata": {},
    "name": "DeploymentStatusPanelScopedQuery",
    "operationKind": "query",
    "text": "query DeploymentStatusPanelScopedQuery(\n  $scope: DeploymentScope!\n  $filter: ScopedDeploymentFilter!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [DeploymentOrderBy!]\n  $withDetails: Boolean!\n) {\n  deployments: scopedDeployments(scope: $scope, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      desiredReplicaCount\n      healthyReplicas: replicas(filter: {healthState: {iEquals: \"healthy\"}}) {\n        totalCount\n      }\n      ...BAIModelDeploymentNodesFragment_3NDDqj\n    }\n  }\n}\n\nfragment BAIDeploymentOwnerInfo_deployment on Deployment {\n  id\n  creator {\n    id\n    email\n    username\n    fullName\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment BAIModelDeploymentNodesFragment_3NDDqj on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  currentRevisionId\n  replicaCount\n  desiredReplicaCount\n  createdAt\n  updatedAt\n  resourceGroup {\n    id\n    name\n  }\n  runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n    totalCount\n  }\n  projectId @include(if: $withDetails)\n  project @include(if: $withDetails) {\n    id\n    name\n  }\n  domain @include(if: $withDetails) {\n    id\n    name\n  }\n  url @include(if: $withDetails)\n  openToPublic @include(if: $withDetails)\n  strategy @include(if: $withDetails)\n  currentRevision @include(if: $withDetails) {\n    id\n    revisionNumber\n    modelMountConfig {\n      vfolder {\n        id\n        name\n      }\n    }\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) @include(if: $withDetails) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...BAIDeploymentOwnerInfo_deployment @include(if: $withDetails)\n}\n"
  }
};
})();

(node as any).hash = "81a6a7baee786780db514cafed2daf59";

export default node;
