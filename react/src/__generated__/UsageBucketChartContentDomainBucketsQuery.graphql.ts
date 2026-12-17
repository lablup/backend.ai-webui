/**
 * @generated SignedSource<<fa511bb3691990772ae6ba934c128e97>>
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
export type UsageBucketChartContentDomainBucketsQuery$variables = {
  domainIds: ReadonlyArray<string>;
  limit: number;
  offset: number;
  periodEnd?: DateFilter | null | undefined;
  periodStart?: DateFilter | null | undefined;
  resourceGroupId: string;
  skipBuckets: boolean;
  skipResourceGroup: boolean;
};
export type UsageBucketChartContentDomainBucketsQuery$data = {
  readonly domainBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly domain: {
        readonly name: string;
      } | null | undefined;
      readonly domainId: string;
      readonly id: string;
      readonly periodStart: string;
    }>;
    readonly totalCount: number;
  };
  readonly resourceGroup?: {
    readonly name: string;
    readonly resourceInfo: {
      readonly capacity: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
    };
  } | null | undefined;
};
export type UsageBucketChartContentDomainBucketsQuery = {
  response: UsageBucketChartContentDomainBucketsQuery$data;
  variables: UsageBucketChartContentDomainBucketsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainIds"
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
  "name": "periodEnd"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "periodStart"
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
  "name": "skipResourceGroup"
},
v8 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v10 = [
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
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceInfo",
  "kind": "LinkedField",
  "name": "resourceInfo",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "capacity",
      "plural": true,
      "selections": (v10/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v12 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "domainIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "domainId"
      },
      {
        "kind": "Variable",
        "name": "periodEnd",
        "variableName": "periodEnd"
      },
      {
        "kind": "Variable",
        "name": "periodStart",
        "variableName": "periodStart"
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
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "periodStart",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceSlotQuantity",
  "kind": "LinkedField",
  "name": "averageDailyUsage",
  "plural": true,
  "selections": (v10/*: any*/),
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
    "name": "UsageBucketChartContentDomainBucketsQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v9/*: any*/),
              (v11/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "domainBuckets",
            "args": (v12/*: any*/),
            "concreteType": "DomainUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedDomainUsageBuckets",
            "plural": false,
            "selections": [
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DomainUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": [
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
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v5/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/),
      (v3/*: any*/),
      (v7/*: any*/),
      (v6/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "UsageBucketChartContentDomainBucketsQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v9/*: any*/),
              (v11/*: any*/),
              (v14/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipBuckets",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "domainBuckets",
            "args": (v12/*: any*/),
            "concreteType": "DomainUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedDomainUsageBuckets",
            "plural": false,
            "selections": [
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DomainUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": [
                      (v9/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "8c4cc5db246cefacc6bf5892df424f65",
    "id": null,
    "metadata": {},
    "name": "UsageBucketChartContentDomainBucketsQuery",
    "operationKind": "query",
    "text": "query UsageBucketChartContentDomainBucketsQuery(\n  $resourceGroupId: UUID!\n  $domainIds: [UUID!]!\n  $periodStart: DateFilter\n  $periodEnd: DateFilter\n  $skipResourceGroup: Boolean!\n  $skipBuckets: Boolean!\n  $limit: Int!\n  $offset: Int!\n) {\n  resourceGroup(id: $resourceGroupId) @skip(if: $skipResourceGroup) {\n    name\n    resourceInfo {\n      capacity {\n        slotName\n        quantity\n      }\n    }\n    id\n  }\n  domainBuckets: scopedDomainUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {domainId: {in: $domainIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $limit, offset: $offset) @skip(if: $skipBuckets) {\n    totalCount\n    items {\n      id\n      domainId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      domain {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5195200576214f10199dfe1c1cc1bb9a";

export default node;
