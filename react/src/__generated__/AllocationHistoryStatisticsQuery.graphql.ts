/**
 * @generated SignedSource<<11b376de7e185a8777ec96f5b84a4290>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserUsageBucketScope = {
  resourceGroupIds: ReadonlyArray<string>;
};
export type ScopedUserUsageBucketFilter = {
  AND?: ReadonlyArray<ScopedUserUsageBucketFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedUserUsageBucketFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedUserUsageBucketFilter> | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  periodEnd?: DateFilter | null | undefined;
  periodStart?: DateFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type DateFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type AllocationHistoryStatisticsQuery$variables = {
  filter: ScopedUserUsageBucketFilter;
  hasScope: boolean;
  limit: number;
  offset: number;
  scope: UserUsageBucketScope;
};
export type AllocationHistoryStatisticsQuery$data = {
  readonly scopedUserUsageBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly periodStart: string;
    }>;
  };
};
export type AllocationHistoryStatisticsQuery = {
  response: AllocationHistoryStatisticsQuery$data;
  variables: AllocationHistoryStatisticsQuery$variables;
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
  "name": "hasScope"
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
  "name": "scope"
},
v5 = [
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
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "periodStart": "ASC"
      }
    ]
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "periodStart",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceSlotQuantity",
  "kind": "LinkedField",
  "name": "averageDailyUsage",
  "plural": true,
  "selections": [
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
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AllocationHistoryStatisticsQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v5/*: any*/),
            "concreteType": "UserUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedUserUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "UserUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v7/*: any*/)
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
      (v0/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AllocationHistoryStatisticsQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v5/*: any*/),
            "concreteType": "UserUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedUserUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "UserUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v7/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "id",
                    "storageKey": null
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
    "cacheID": "a580c528d9491deca4845121b1ede60e",
    "id": null,
    "metadata": {},
    "name": "AllocationHistoryStatisticsQuery",
    "operationKind": "query",
    "text": "query AllocationHistoryStatisticsQuery(\n  $scope: UserUsageBucketScope!\n  $filter: ScopedUserUsageBucketFilter!\n  $limit: Int!\n  $offset: Int!\n  $hasScope: Boolean!\n) {\n  scopedUserUsageBuckets(scope: $scope, filter: $filter, orderBy: [{periodStart: ASC}], limit: $limit, offset: $offset) @include(if: $hasScope) {\n    items {\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bade1ad3e16b52e3f07eabab1a65021b";

export default node;
