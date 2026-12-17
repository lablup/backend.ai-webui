/**
 * @generated SignedSource<<ac1cc86030eee1d27c387b3c6371b331>>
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
export type UsageBucketChartContentProjectBucketsQuery$variables = {
  limit: number;
  offset: number;
  periodEnd?: DateFilter | null | undefined;
  periodStart?: DateFilter | null | undefined;
  projectIds: ReadonlyArray<string>;
  resourceGroupId: string;
  skipBuckets: boolean;
};
export type UsageBucketChartContentProjectBucketsQuery$data = {
  readonly projectBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly id: string;
      readonly periodStart: string;
      readonly project: {
        readonly name: string;
      } | null | undefined;
      readonly projectId: string;
    }>;
    readonly totalCount: number;
  };
};
export type UsageBucketChartContentProjectBucketsQuery = {
  response: UsageBucketChartContentProjectBucketsQuery$data;
  variables: UsageBucketChartContentProjectBucketsQuery$variables;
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
v7 = [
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
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "periodStart",
  "storageKey": null
},
v12 = {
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
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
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
    "name": "UsageBucketChartContentProjectBucketsQuery",
    "selections": [
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "projectBuckets",
            "args": (v7/*: any*/),
            "concreteType": "ProjectUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedProjectUsageBuckets",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v12/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Project",
                    "kind": "LinkedField",
                    "name": "project",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/)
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
      (v4/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "UsageBucketChartContentProjectBucketsQuery",
    "selections": [
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "projectBuckets",
            "args": (v7/*: any*/),
            "concreteType": "ProjectUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedProjectUsageBuckets",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v12/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Project",
                    "kind": "LinkedField",
                    "name": "project",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      (v9/*: any*/)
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
    "cacheID": "dc03e6d531800a0fbefd5b21fdc4ca8a",
    "id": null,
    "metadata": {},
    "name": "UsageBucketChartContentProjectBucketsQuery",
    "operationKind": "query",
    "text": "query UsageBucketChartContentProjectBucketsQuery(\n  $resourceGroupId: UUID!\n  $projectIds: [UUID!]!\n  $periodStart: DateFilter\n  $periodEnd: DateFilter\n  $skipBuckets: Boolean!\n  $limit: Int!\n  $offset: Int!\n) {\n  projectBuckets: scopedProjectUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {projectId: {in: $projectIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $limit, offset: $offset) @skip(if: $skipBuckets) {\n    totalCount\n    items {\n      id\n      projectId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      project {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "668cbbe45720dba782a0f49f81bfde90";

export default node;
