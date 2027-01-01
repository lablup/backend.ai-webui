/**
 * @generated SignedSource<<3698cfa1c2b9fca23eb000ddaaec18e4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionNetworkType = "HOST" | "PERSISTENT" | "VOLATILE" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type ScopedSessionFilter = {
  AND?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  batchTimeoutSec?: IntFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  desiredState?: SessionDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  isPreemptible?: boolean | null | undefined;
  kernelGroupEnviron?: KernelGroupEnvironRelationFilter | null | undefined;
  kernelGroupResourceSlots?: KernelGroupResourceSlotRelationFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  networkId?: UUIDFilter | null | undefined;
  networkType?: SessionNetworkTypeEnumFilter | null | undefined;
  priority?: IntFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaId?: UUIDFilter | null | undefined;
  requestedStartsAt?: DateTimeFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  result?: SessionResultEnumFilter | null | undefined;
  sessionGroupId?: UUIDFilter | null | undefined;
  sessionType?: SessionTypeEnumFilter | null | undefined;
  startedAt?: DateTimeFilter | null | undefined;
  state?: SessionStateEnumFilter | null | undefined;
  tag?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  tier?: IntFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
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
export type SessionTypeEnumFilter = {
  equals?: SessionType | null | undefined;
  in?: ReadonlyArray<SessionType> | null | undefined;
  notEquals?: SessionType | null | undefined;
  notIn?: ReadonlyArray<SessionType> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type SessionStateEnumFilter = {
  equals?: SessionState | null | undefined;
  in?: ReadonlyArray<SessionState> | null | undefined;
  notEquals?: SessionState | null | undefined;
  notIn?: ReadonlyArray<SessionState> | null | undefined;
};
export type SessionDesiredStateEnumFilter = {
  equals?: SessionDesiredState | null | undefined;
  in?: ReadonlyArray<SessionDesiredState> | null | undefined;
  notEquals?: SessionDesiredState | null | undefined;
  notIn?: ReadonlyArray<SessionDesiredState> | null | undefined;
};
export type SessionResultEnumFilter = {
  equals?: SessionResult | null | undefined;
  in?: ReadonlyArray<SessionResult> | null | undefined;
  notEquals?: SessionResult | null | undefined;
  notIn?: ReadonlyArray<SessionResult> | null | undefined;
};
export type SessionNetworkTypeEnumFilter = {
  equals?: SessionNetworkType | null | undefined;
  in?: ReadonlyArray<SessionNetworkType> | null | undefined;
  notEquals?: SessionNetworkType | null | undefined;
  notIn?: ReadonlyArray<SessionNetworkType> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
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
export type KernelGroupEnvironRelationFilter = {
  every?: KernelGroupEnvironFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: KernelGroupEnvironFilter | null | undefined;
  some?: KernelGroupEnvironFilter | null | undefined;
};
export type KernelGroupEnvironFilter = {
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
};
export type KernelGroupResourceSlotRelationFilter = {
  every?: KernelGroupResourceSlotFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: KernelGroupResourceSlotFilter | null | undefined;
  some?: KernelGroupResourceSlotFilter | null | undefined;
};
export type KernelGroupResourceSlotFilter = {
  fieldId?: UUIDFilter | null | undefined;
  quantity?: DecimalFilter | null | undefined;
  slotName?: StringFilter | null | undefined;
};
export type DecimalFilter = {
  equals?: string | null | undefined;
  greaterThan?: string | null | undefined;
  greaterThanOrEqual?: string | null | undefined;
  lessThan?: string | null | undefined;
  lessThanOrEqual?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type SessionOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  priority?: OrderDirection | null | undefined;
  requestedStartsAt?: OrderDirection | null | undefined;
  startedAt?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  terminatedAt?: OrderDirection | null | undefined;
  tier?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ComputeSessionListPageQuery$variables = {
  countFilter?: ScopedSessionFilter | null | undefined;
  filter?: ScopedSessionFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<SessionOrderBy> | null | undefined;
  userId: string;
};
export type ComputeSessionListPageQuery$data = {
  readonly counts: ReadonlyArray<{
    readonly groups: ReadonlyArray<{
      readonly count: number;
      readonly key: {
        readonly sessionType: SessionType | null | undefined;
      };
    }>;
    readonly total: {
      readonly count: number;
    } | null | undefined;
  }>;
  readonly mySessions: {
    readonly items: ReadonlyArray<{
      readonly desiredState: SessionDesiredState;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly state: SessionState;
      readonly " $fragmentSpreads": FragmentRefs<"SessionNodesFragment" | "TerminateSessionModalFragment" | "WebMCPSessionListToolsFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type ComputeSessionListPageQuery = {
  response: ComputeSessionListPageQuery$data;
  variables: ComputeSessionListPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "countFilter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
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
  "name": "entityId",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "sessionType",
  "storageKey": null
},
v15 = {
  "alias": "counts",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "countFilter"
    },
    {
      "kind": "Literal",
      "name": "groupBy",
      "value": {
        "sessionType": {}
      }
    },
    {
      "items": [
        {
          "fields": [
            {
              "kind": "Variable",
              "name": "userId",
              "variableName": "userId"
            }
          ],
          "kind": "ObjectValue",
          "name": "scope.0"
        }
      ],
      "kind": "ListValue",
      "name": "scope"
    }
  ],
  "concreteType": "ScopedSessionAggregate",
  "kind": "LinkedField",
  "name": "scopedSessionAggregates",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SessionAggregateValues",
      "kind": "LinkedField",
      "name": "total",
      "plural": false,
      "selections": [
        (v13/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "SessionAggregateGroup",
      "kind": "LinkedField",
      "name": "groups",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionGroupKey",
          "kind": "LinkedField",
          "name": "key",
          "plural": false,
          "selections": [
            (v14/*: any*/)
          ],
          "storageKey": null
        },
        (v13/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v16 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "slotName",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
],
v17 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v19 = [
  (v9/*: any*/),
  (v10/*: any*/),
  (v8/*: any*/)
],
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
};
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
    "name": "ComputeSessionListPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "SessionNodesFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "TerminateSessionModalFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "WebMCPSessionListToolsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v15/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "ComputeSessionListPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "result",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionResourceAllocation",
                "kind": "LinkedField",
                "name": "resourceAllocation",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "used",
                    "plural": true,
                    "selections": (v16/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "requested",
                    "plural": true,
                    "selections": (v16/*: any*/),
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "tier",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "priority",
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
                "name": "terminatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterSize",
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v17/*: any*/),
                "concreteType": "KernelPage",
                "kind": "LinkedField",
                "name": "kernels",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Kernel",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v18/*: any*/),
                      (v11/*: any*/),
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "containerId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Agent",
                        "kind": "LinkedField",
                        "name": "agent",
                        "plural": false,
                        "selections": (v19/*: any*/),
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterIdx",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterRole",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterHostname",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "kernels(limit:100)"
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "startedAt",
                "storageKey": null
              },
              (v20/*: any*/),
              (v14/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "project",
                "plural": false,
                "selections": [
                  (v9/*: any*/),
                  (v8/*: any*/),
                  (v10/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v9/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  },
                  (v8/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v10/*: any*/),
                  (v8/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "KernelGroup",
                "kind": "LinkedField",
                "name": "mainKernelGroup",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "imageName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "startupCommand",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v10/*: any*/),
                      (v20/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "architecture",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ImageLabel",
                        "kind": "LinkedField",
                        "name": "labels",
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
                          }
                        ],
                        "storageKey": null
                      },
                      (v8/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": (v17/*: any*/),
                    "concreteType": "KernelGroupVFolderMountPage",
                    "kind": "LinkedField",
                    "name": "vfolderMounts",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "KernelGroupVFolderMount",
                        "kind": "LinkedField",
                        "name": "items",
                        "plural": true,
                        "selections": [
                          (v18/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "mountDestination",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": (v19/*: any*/),
                            "storageKey": null
                          },
                          (v8/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "vfolderMounts(limit:100)"
                  },
                  (v8/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Literal",
                    "name": "limit",
                    "value": 20
                  }
                ],
                "concreteType": "SessionIdleCheckPage",
                "kind": "LinkedField",
                "name": "idleChecks",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "SessionIdleCheck",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "expireAt",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "lastStatus",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "IdleChecker",
                        "kind": "LinkedField",
                        "name": "idleChecker",
                        "plural": false,
                        "selections": [
                          (v10/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "type",
                            "storageKey": null
                          },
                          (v8/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "idleChecks(limit:20)"
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Session",
                "kind": "LinkedField",
                "name": "dependencies",
                "plural": true,
                "selections": [
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v8/*: any*/),
                  (v11/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionApp",
                "kind": "LinkedField",
                "name": "apps",
                "plural": true,
                "selections": [
                  (v10/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "protocol",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterMode",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v10/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v15/*: any*/)
    ]
  },
  "params": {
    "cacheID": "9589c92b40547a954caa517c2a0fa846",
    "id": null,
    "metadata": {},
    "name": "ComputeSessionListPageQuery",
    "operationKind": "query",
    "text": "query ComputeSessionListPageQuery(\n  $limit: Int\n  $offset: Int\n  $filter: ScopedSessionFilter\n  $orderBy: [SessionOrderBy!]\n  $userId: UUID!\n  $countFilter: ScopedSessionFilter\n) {\n  mySessions(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      state\n      desiredState\n      ...SessionNodesFragment\n      ...TerminateSessionModalFragment\n      ...WebMCPSessionListToolsFragment\n    }\n  }\n  counts: scopedSessionAggregates(scope: [{userId: $userId}], filter: $countFilter, groupBy: {sessionType: {}}) {\n    total {\n      count\n    }\n    groups {\n      key {\n        sessionType\n      }\n      count\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment BAISessionAgentIdsFragment on Session {\n  kernels(limit: 100) {\n    items {\n      fieldId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment BAISessionClusterModeFragment on Session {\n  clusterMode\n  clusterSize\n}\n\nfragment BAISessionTypeTokenFragment on Session {\n  sessionType\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  terminatedAt\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment EditSessionPriorityModalFragment on Session {\n  id\n  entityId\n  name\n  tier\n  priority\n}\n\nfragment EditableSessionNameFragment on Session {\n  id\n  entityId\n  name\n  state\n  user {\n    entityId\n    id\n  }\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  apps {\n    name\n    protocol\n  }\n  ...useBackendAIAppLauncherFragment\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment SessionCurrentUsageFragment on Session {\n  entityId\n  state\n  tag\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n\nfragment SessionDetailContentFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  tag\n  createdAt\n  terminatedAt\n  project {\n    entityId\n    id\n  }\n  user {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n  mainKernelGroup {\n    imageName\n    startupCommand\n    image {\n      ...BAIImageNodeSimpleTagV2Fragment\n      id\n    }\n    vfolderMounts(limit: 100) {\n      items {\n        fieldId\n        mountDestination\n        vfolder {\n          entityId\n          name\n          id\n        }\n        id\n      }\n    }\n    id\n  }\n  idleChecks(limit: 20) {\n    items {\n      expireAt\n    }\n  }\n  dependencies {\n    entityId\n    name\n    id\n  }\n  ...SessionStatusBadgeFragment\n  ...SessionActionButtonsFragment\n  ...BAISessionTypeTokenFragment\n  ...EditableSessionNameFragment\n  ...SessionReservationFragment\n  ...SessionIdleChecksNodeFragment\n  ...BAISessionAgentIdsFragment\n  ...BAISessionClusterModeFragment\n  ...SessionCurrentUsageFragment\n  ...SessionWaitingReasonFragment\n}\n\nfragment SessionDetailDrawerFragment on Session {\n  id\n  ...SessionDetailContentFragment\n}\n\nfragment SessionIdleChecksNodeFragment on Session {\n  id\n  idleChecks(limit: 20) {\n    items {\n      lastStatus\n      expireAt\n      idleChecker {\n        name\n        type\n        id\n      }\n    }\n  }\n}\n\nfragment SessionNodesFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  result\n  resourceAllocation {\n    used {\n      slotName\n      quantity\n    }\n    requested {\n      slotName\n      quantity\n    }\n  }\n  tier\n  priority\n  createdAt\n  terminatedAt\n  ...SessionStatusBadgeFragment\n  ...SessionReservationFragment\n  ...SessionSlotCellFragment\n  ...SessionDetailDrawerFragment\n  ...BAISessionAgentIdsFragment\n  ...BAISessionTypeTokenFragment\n  ...BAISessionClusterModeFragment\n  ...TerminateSessionModalFragment\n  ...EditSessionPriorityModalFragment\n  mainKernelGroup {\n    id\n    imageName\n  }\n  domain {\n    id\n    name\n  }\n  project {\n    id\n    name\n  }\n  resourceGroup {\n    id\n    name\n  }\n  user {\n    id\n    email\n  }\n  dependencies {\n    id\n    entityId\n    name\n  }\n}\n\nfragment SessionReservationFragment on Session {\n  id\n  createdAt\n  startedAt\n  terminatedAt\n}\n\nfragment SessionSlotCellFragment on Session {\n  id\n  entityId\n  state\n  tag\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n\nfragment SessionWaitingReasonFragment on Session {\n  entityId\n  state\n  dependencies {\n    entityId\n    name\n    state\n    id\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment WebMCPSessionListToolsFragment on Session {\n  entityId\n  name\n  state\n  tier\n  priority\n  result\n  sessionType\n  createdAt\n  terminatedAt\n  resourceGroup {\n    name\n    id\n  }\n  domain {\n    name\n    id\n  }\n  project {\n    name\n    id\n  }\n  kernels(limit: 100) {\n    items {\n      agent {\n        name\n        id\n      }\n      id\n    }\n  }\n  user {\n    email\n    id\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "5602484447fef6b7e6eead9785edf782";

export default node;
