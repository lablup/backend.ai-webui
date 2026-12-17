/**
 * @generated SignedSource<<7cbe125392d11dfd986fd0d9b0672d3b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DateFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type UsageBucketChartContentUserBucketsQuery$variables = {
  limit: number;
  offset: number;
  periodEnd?: DateFilter | null | undefined;
  periodStart?: DateFilter | null | undefined;
  projectIds: ReadonlyArray<string>;
  resourceGroupId: string;
  skipBuckets: boolean;
  userIds: ReadonlyArray<string>;
};
export type UsageBucketChartContentUserBucketsQuery$data = {
  readonly userBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly id: string;
      readonly periodStart: string;
      readonly user: {
        readonly email: string;
      } | null | undefined;
      readonly userId: string;
    }>;
    readonly totalCount: number;
  };
};
export type UsageBucketChartContentUserBucketsQuery = {
  response: UsageBucketChartContentUserBucketsQuery$data;
  variables: UsageBucketChartContentUserBucketsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "periodEnd"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "periodStart"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipBuckets"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userIds"
},
v8 = [
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "periodEnd",
        "variableName": "periodEnd"
      },
      {
        "kind": "Variable",
        "name": "periodStart",
        "variableName": "periodStart"
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "projectIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "projectId"
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "userIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "userId"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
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
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "resourceGroupIds.0",
            "variableName": "resourceGroupId"
          }
        ],
        "kind": "ListValue",
        "name": "resourceGroupIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "periodStart",
  "storageKey": null
},
v13 = {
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
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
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
      (v6/*: any*/),
      (v7/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "UsageBucketChartContentUserBucketsQuery",
    "selections": [
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "userBuckets",
            "args": (v8/*: any*/),
            "concreteType": "UserUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedUserUsageBuckets",
            "plural": false,
            "selections": [
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "UserUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v12/*: any*/),
                  (v13/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v14/*: any*/)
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
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v5/*: any*/),
      (v7/*: any*/),
      (v4/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "UsageBucketChartContentUserBucketsQuery",
    "selections": [
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "userBuckets",
            "args": (v8/*: any*/),
            "concreteType": "UserUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedUserUsageBuckets",
            "plural": false,
            "selections": [
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "UserUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v12/*: any*/),
                  (v13/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v14/*: any*/),
                      (v10/*: any*/)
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
      }
    ]
  },
  "params": {
    "cacheID": "ba0270092d00359668264bd4aea49166",
    "id": null,
    "metadata": {},
    "name": "UsageBucketChartContentUserBucketsQuery",
    "operationKind": "query",
    "text": "query UsageBucketChartContentUserBucketsQuery(\n  $resourceGroupId: UUID!\n  $userIds: [UUID!]!\n  $projectIds: [UUID!]!\n  $periodStart: DateFilter\n  $periodEnd: DateFilter\n  $skipBuckets: Boolean!\n  $limit: Int!\n  $offset: Int!\n) {\n  userBuckets: scopedUserUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {userId: {in: $userIds}, projectId: {in: $projectIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $limit, offset: $offset) @skip(if: $skipBuckets) {\n    totalCount\n    items {\n      id\n      userId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      user {\n        email\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "49172873ac71cf8e45b53c05a6220b89";

export default node;
