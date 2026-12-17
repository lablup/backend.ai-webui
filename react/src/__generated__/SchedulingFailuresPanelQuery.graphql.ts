/**
 * @generated SignedSource<<79cc1ae3d82b3c15c5386983934c6f24>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type TransitionHistoryActorType = "USER" | "WORKER" | "%future added value";
export type TransitionHistoryCategory = "DESIRED_STATE" | "OBSERVED_STATE" | "STATE" | "%future added value";
export type TransitionHistoryResult = "FAILURE" | "SUCCESS" | "%future added value";
export type AdminTransitionHistoryFilter = {
  AND?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  OR?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  actorId?: UUIDFilter | null | undefined;
  actorType?: TransitionHistoryActorTypeEnumFilter | null | undefined;
  category?: TransitionHistoryCategoryEnumFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  fromState?: StringFilter | null | undefined;
  result?: TransitionHistoryResultEnumFilter | null | undefined;
  targetId?: UUIDFilter | null | undefined;
  targetType?: StringFilter | null | undefined;
  toState?: StringFilter | null | undefined;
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
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type TransitionHistoryCategoryEnumFilter = {
  equals?: TransitionHistoryCategory | null | undefined;
  in?: ReadonlyArray<TransitionHistoryCategory> | null | undefined;
  notEquals?: TransitionHistoryCategory | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryCategory> | null | undefined;
};
export type TransitionHistoryActorTypeEnumFilter = {
  equals?: TransitionHistoryActorType | null | undefined;
  in?: ReadonlyArray<TransitionHistoryActorType> | null | undefined;
  notEquals?: TransitionHistoryActorType | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryActorType> | null | undefined;
};
export type TransitionHistoryResultEnumFilter = {
  equals?: TransitionHistoryResult | null | undefined;
  in?: ReadonlyArray<TransitionHistoryResult> | null | undefined;
  notEquals?: TransitionHistoryResult | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryResult> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type SchedulingFailuresPanelQuery$variables = {
  creating: AdminTransitionHistoryFilter;
  filter: AdminTransitionHistoryFilter;
  limit: number;
  offset: number;
  other: AdminTransitionHistoryFilter;
  pending: AdminTransitionHistoryFilter;
  preparing: AdminTransitionHistoryFilter;
};
export type SchedulingFailuresPanelQuery$data = {
  readonly creating: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly histories: Result<{
    readonly items: ReadonlyArray<{
      readonly errorCode: string | null | undefined;
      readonly id: string;
      readonly message: string | null | undefined;
      readonly phase: string | null | undefined;
      readonly targetId: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAISchedulingHistoryNodesFragment">;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly other: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly pending: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly preparing: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type SchedulingFailuresPanelQuery = {
  response: SchedulingFailuresPanelQuery$data;
  variables: SchedulingFailuresPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "creating"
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
  "name": "other"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "pending"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "preparing"
},
v7 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v9 = [
  (v8/*: any*/)
],
v10 = {
  "alias": "pending",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "pending"
    },
    (v7/*: any*/)
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "adminTransitionHistories",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v11 = {
  "alias": "preparing",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "preparing"
    },
    (v7/*: any*/)
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "adminTransitionHistories",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v12 = {
  "alias": "creating",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "creating"
    },
    (v7/*: any*/)
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "adminTransitionHistories",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v13 = {
  "alias": "other",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "other"
    },
    (v7/*: any*/)
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "adminTransitionHistories",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v14 = [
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
  }
],
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetId",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "phase",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "errorCode",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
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
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulingFailuresPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v10/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v11/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v12/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v13/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "histories",
          "args": (v14/*: any*/),
          "concreteType": "TransitionHistoryPage",
          "kind": "LinkedField",
          "name": "adminTransitionHistories",
          "plural": false,
          "selections": [
            (v8/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "TransitionHistory",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v15/*: any*/),
                (v16/*: any*/),
                (v17/*: any*/),
                (v18/*: any*/),
                (v19/*: any*/),
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "BAISchedulingHistoryNodesFragment"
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
      (v1/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "SchedulingFailuresPanelQuery",
    "selections": [
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      {
        "alias": "histories",
        "args": (v14/*: any*/),
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "adminTransitionHistories",
        "plural": false,
        "selections": [
          (v8/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "TransitionHistory",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v15/*: any*/),
              (v16/*: any*/),
              (v17/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "category",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fromState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "toState",
                "storageKey": null
              },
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
                "kind": "ScalarField",
                "name": "attempts",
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
                "concreteType": null,
                "kind": "LinkedField",
                "name": "actor",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "__typename",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "type",
                    "storageKey": null
                  },
                  {
                    "kind": "InlineFragment",
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "userId",
                        "storageKey": null
                      }
                    ],
                    "type": "TransitionHistoryUserActor",
                    "abstractKey": null
                  }
                ],
                "storageKey": null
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
    "cacheID": "3587fc271be2d7267fbb6873fc77a668",
    "id": null,
    "metadata": {},
    "name": "SchedulingFailuresPanelQuery",
    "operationKind": "query",
    "text": "query SchedulingFailuresPanelQuery(\n  $filter: AdminTransitionHistoryFilter!\n  $pending: AdminTransitionHistoryFilter!\n  $preparing: AdminTransitionHistoryFilter!\n  $creating: AdminTransitionHistoryFilter!\n  $other: AdminTransitionHistoryFilter!\n  $limit: Int!\n  $offset: Int!\n) {\n  pending: adminTransitionHistories(filter: $pending, limit: 1) {\n    totalCount\n  }\n  preparing: adminTransitionHistories(filter: $preparing, limit: 1) {\n    totalCount\n  }\n  creating: adminTransitionHistories(filter: $creating, limit: 1) {\n    totalCount\n  }\n  other: adminTransitionHistories(filter: $other, limit: 1) {\n    totalCount\n  }\n  histories: adminTransitionHistories(filter: $filter, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      targetId\n      phase\n      errorCode\n      message\n      ...BAISchedulingHistoryNodesFragment\n    }\n  }\n}\n\nfragment BAISchedulingHistoryNodesFragment on TransitionHistory {\n  id\n  category\n  phase\n  fromState\n  toState\n  result\n  errorCode\n  message\n  attempts\n  createdAt\n  updatedAt\n  actor {\n    __typename\n    type\n    ... on TransitionHistoryUserActor {\n      userId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "09bbf1562b58d702e90748f8a0ab012b";

export default node;
