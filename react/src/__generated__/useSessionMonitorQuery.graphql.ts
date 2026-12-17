/**
 * @generated SignedSource<<81b513d2dc3598874d9560c3527bd068>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionNetworkType = "HOST" | "PERSISTENT" | "VOLATILE" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type SessionScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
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
export type useSessionMonitorQuery$variables = {
  errorFilter?: ScopedSessionFilter | null | undefined;
  filter?: ScopedSessionFilter | null | undefined;
  limit?: number | null | undefined;
  runningFilter?: ScopedSessionFilter | null | undefined;
  scope: SessionScope;
  startingFilter?: ScopedSessionFilter | null | undefined;
  withBreakdown: boolean;
  withEntries: boolean;
  withErrors: boolean;
  withRows: boolean;
  withSlots: boolean;
  withStarting: boolean;
};
export type useSessionMonitorQuery$data = {
  readonly errorCount?: {
    readonly totalCount: number;
  };
  readonly matching: {
    readonly totalCount: number;
  };
  readonly runningCount?: {
    readonly totalCount: number;
  };
  readonly sessions?: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly entityId: string;
      readonly id: string;
      readonly idleChecks: {
        readonly items: ReadonlyArray<{
          readonly expireAt: string | null | undefined;
          readonly idleChecker: {
            readonly name: string;
            readonly type: string;
          } | null | undefined;
        }>;
      };
      readonly name: string;
      readonly resourceAllocation?: {
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
      readonly row?: {
        readonly " $fragmentSpreads": FragmentRefs<"SessionMonitorItemFragment">;
      } | null | undefined;
      readonly state: SessionState;
      readonly user: {
        readonly entityId: string;
      } | null | undefined;
    }>;
  };
  readonly startingCount?: {
    readonly totalCount: number;
  };
};
export type useSessionMonitorQuery = {
  response: useSessionMonitorQuery$data;
  variables: useSessionMonitorQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "errorFilter"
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
  "name": "runningFilter"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "startingFilter"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withBreakdown"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withEntries"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withErrors"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withRows"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withSlots"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "withStarting"
},
v12 = {
  "kind": "Variable",
  "name": "filter",
  "variableName": "filter"
},
v13 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v14 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v15 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v16 = {
  "alias": "matching",
  "args": [
    (v12/*: any*/),
    (v13/*: any*/),
    (v14/*: any*/)
  ],
  "concreteType": "SessionPage",
  "kind": "LinkedField",
  "name": "scopedSessions",
  "plural": false,
  "selections": (v15/*: any*/),
  "storageKey": null
},
v17 = {
  "condition": "withBreakdown",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": "runningCount",
      "args": [
        {
          "kind": "Variable",
          "name": "filter",
          "variableName": "runningFilter"
        },
        (v13/*: any*/),
        (v14/*: any*/)
      ],
      "concreteType": "SessionPage",
      "kind": "LinkedField",
      "name": "scopedSessions",
      "plural": false,
      "selections": (v15/*: any*/),
      "storageKey": null
    }
  ]
},
v18 = {
  "condition": "withStarting",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": "startingCount",
      "args": [
        {
          "kind": "Variable",
          "name": "filter",
          "variableName": "startingFilter"
        },
        (v13/*: any*/),
        (v14/*: any*/)
      ],
      "concreteType": "SessionPage",
      "kind": "LinkedField",
      "name": "scopedSessions",
      "plural": false,
      "selections": (v15/*: any*/),
      "storageKey": null
    }
  ]
},
v19 = {
  "condition": "withErrors",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": "errorCount",
      "args": [
        {
          "kind": "Variable",
          "name": "filter",
          "variableName": "errorFilter"
        },
        (v13/*: any*/),
        (v14/*: any*/)
      ],
      "concreteType": "SessionPage",
      "kind": "LinkedField",
      "name": "scopedSessions",
      "plural": false,
      "selections": (v15/*: any*/),
      "storageKey": null
    }
  ]
},
v20 = [
  (v12/*: any*/),
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "createdAt": "DESC"
      }
    ]
  },
  (v14/*: any*/)
],
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v26 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 20
  }
],
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "expireAt",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v29 = [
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
v30 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceSlotQuantity",
  "kind": "LinkedField",
  "name": "used",
  "plural": true,
  "selections": (v29/*: any*/),
  "storageKey": null
},
v31 = {
  "condition": "withSlots",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SessionResourceAllocation",
      "kind": "LinkedField",
      "name": "resourceAllocation",
      "plural": false,
      "selections": [
        (v30/*: any*/)
      ],
      "storageKey": null
    }
  ]
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useSessionMonitorQuery",
    "selections": [
      (v16/*: any*/),
      (v17/*: any*/),
      (v18/*: any*/),
      (v19/*: any*/),
      {
        "condition": "withEntries",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "sessions",
            "args": (v20/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "scopedSessions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Session",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v21/*: any*/),
                  (v22/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  (v25/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v22/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": (v26/*: any*/),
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
                          (v27/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "IdleChecker",
                            "kind": "LinkedField",
                            "name": "idleChecker",
                            "plural": false,
                            "selections": [
                              (v23/*: any*/),
                              (v28/*: any*/)
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "idleChecks(limit:20)"
                  },
                  (v31/*: any*/),
                  {
                    "condition": "withRows",
                    "kind": "Condition",
                    "passingValue": true,
                    "selections": [
                      {
                        "fragment": {
                          "kind": "InlineFragment",
                          "selections": [
                            {
                              "args": null,
                              "kind": "FragmentSpread",
                              "name": "SessionMonitorItemFragment"
                            }
                          ],
                          "type": "Session",
                          "abstractKey": null
                        },
                        "kind": "AliasedInlineFragmentSpread",
                        "name": "row"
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
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v1/*: any*/),
      (v3/*: any*/),
      (v5/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/),
      (v7/*: any*/),
      (v10/*: any*/),
      (v9/*: any*/),
      (v6/*: any*/),
      (v11/*: any*/),
      (v8/*: any*/)
    ],
    "kind": "Operation",
    "name": "useSessionMonitorQuery",
    "selections": [
      (v16/*: any*/),
      (v17/*: any*/),
      (v18/*: any*/),
      (v19/*: any*/),
      {
        "condition": "withEntries",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "sessions",
            "args": (v20/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "scopedSessions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Session",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v21/*: any*/),
                  (v22/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  (v25/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v22/*: any*/),
                      (v21/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": (v26/*: any*/),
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
                          (v27/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "IdleChecker",
                            "kind": "LinkedField",
                            "name": "idleChecker",
                            "plural": false,
                            "selections": [
                              (v23/*: any*/),
                              (v28/*: any*/),
                              (v21/*: any*/)
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "idleChecks(limit:20)"
                  },
                  (v31/*: any*/),
                  {
                    "condition": "withRows",
                    "kind": "Condition",
                    "passingValue": true,
                    "selections": [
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
                            "name": "requested",
                            "plural": true,
                            "selections": (v29/*: any*/),
                            "storageKey": null
                          },
                          (v30/*: any*/)
                        ],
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
                        "name": "clusterSize",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": [
                          {
                            "kind": "Literal",
                            "name": "limit",
                            "value": 100
                          }
                        ],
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
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "fieldId",
                                "storageKey": null
                              },
                              (v24/*: any*/),
                              (v21/*: any*/)
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": "kernels(limit:100)"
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
      }
    ]
  },
  "params": {
    "cacheID": "394f3a6bd0f0f905177e6282ec6534f0",
    "id": null,
    "metadata": {},
    "name": "useSessionMonitorQuery",
    "operationKind": "query",
    "text": "query useSessionMonitorQuery(\n  $scope: SessionScope!\n  $filter: ScopedSessionFilter\n  $runningFilter: ScopedSessionFilter\n  $startingFilter: ScopedSessionFilter\n  $errorFilter: ScopedSessionFilter\n  $limit: Int\n  $withEntries: Boolean!\n  $withSlots: Boolean!\n  $withRows: Boolean!\n  $withBreakdown: Boolean!\n  $withStarting: Boolean!\n  $withErrors: Boolean!\n) {\n  matching: scopedSessions(scope: $scope, filter: $filter, limit: 1) {\n    totalCount\n  }\n  runningCount: scopedSessions(scope: $scope, filter: $runningFilter, limit: 1) @include(if: $withBreakdown) {\n    totalCount\n  }\n  startingCount: scopedSessions(scope: $scope, filter: $startingFilter, limit: 1) @include(if: $withStarting) {\n    totalCount\n  }\n  errorCount: scopedSessions(scope: $scope, filter: $errorFilter, limit: 1) @include(if: $withErrors) {\n    totalCount\n  }\n  sessions: scopedSessions(scope: $scope, filter: $filter, orderBy: [{createdAt: DESC}], limit: $limit) @include(if: $withEntries) {\n    items {\n      id\n      entityId\n      name\n      state\n      createdAt\n      user {\n        entityId\n        id\n      }\n      idleChecks(limit: 20) {\n        items {\n          expireAt\n          idleChecker {\n            name\n            type\n            id\n          }\n        }\n      }\n      resourceAllocation @include(if: $withSlots) {\n        used {\n          slotName\n          quantity\n        }\n      }\n      ...SessionMonitorItemFragment @include(if: $withRows)\n    }\n  }\n}\n\nfragment SessionMonitorItemFragment on Session {\n  id\n  entityId\n  name\n  state\n  createdAt\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n  ...SessionStatusBadgeFragment\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bcaf9cdda93b69f4725cf7b862dcb011";

export default node;
