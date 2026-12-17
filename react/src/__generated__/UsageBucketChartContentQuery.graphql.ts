/**
 * @generated SignedSource<<1492f4ae9f889035c625c7cce70ae6ed>>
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
export type UsageBucketChartContentQuery$variables = {
  domainIds: ReadonlyArray<string>;
  domainLimit?: number | null | undefined;
  periodEnd?: DateFilter | null | undefined;
  periodStart?: DateFilter | null | undefined;
  projectIds: ReadonlyArray<string>;
  projectLimit?: number | null | undefined;
  resourceGroupId: string;
  skipDomain: boolean;
  skipProject: boolean;
  skipResourceGroup: boolean;
  skipUser: boolean;
  userIds: ReadonlyArray<string>;
  userLimit?: number | null | undefined;
};
export type UsageBucketChartContentQuery$data = {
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
      readonly periodStart: string;
    }>;
  };
  readonly projectBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly periodStart: string;
      readonly project: {
        readonly name: string;
      } | null | undefined;
      readonly projectId: string;
    }>;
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
  readonly userBuckets?: {
    readonly items: ReadonlyArray<{
      readonly averageDailyUsage: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly periodStart: string;
      readonly user: {
        readonly email: string;
      } | null | undefined;
      readonly userId: string;
    }>;
  };
};
export type UsageBucketChartContentQuery = {
  response: UsageBucketChartContentQuery$data;
  variables: UsageBucketChartContentQuery$variables;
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
  "name": "domainLimit"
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
  "name": "projectLimit"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipDomain"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipProject"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipResourceGroup"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipUser"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userIds"
},
v12 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userLimit"
},
v13 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v15 = [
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
v16 = {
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
      "selections": (v15/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v17 = {
  "kind": "Variable",
  "name": "periodEnd",
  "variableName": "periodEnd"
},
v18 = {
  "kind": "Variable",
  "name": "periodStart",
  "variableName": "periodStart"
},
v19 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "periodStart": "ASC"
    }
  ]
},
v20 = {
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
},
v21 = [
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
      (v17/*: any*/),
      (v18/*: any*/)
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "domainLimit"
  },
  (v19/*: any*/),
  (v20/*: any*/)
],
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "periodStart",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceSlotQuantity",
  "kind": "LinkedField",
  "name": "averageDailyUsage",
  "plural": true,
  "selections": (v15/*: any*/),
  "storageKey": null
},
v25 = [
  (v14/*: any*/)
],
v26 = {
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
v27 = [
  {
    "fields": [
      (v17/*: any*/),
      (v18/*: any*/),
      (v26/*: any*/)
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "projectLimit"
  },
  (v19/*: any*/),
  (v20/*: any*/)
],
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v29 = [
  {
    "fields": [
      (v17/*: any*/),
      (v18/*: any*/),
      (v26/*: any*/),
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
    "variableName": "userLimit"
  },
  (v19/*: any*/),
  (v20/*: any*/)
],
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v33 = [
  (v14/*: any*/),
  (v32/*: any*/)
];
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
      (v11/*: any*/),
      (v12/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "UsageBucketChartContentQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v13/*: any*/),
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v14/*: any*/),
              (v16/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipDomain",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "domainBuckets",
            "args": (v21/*: any*/),
            "concreteType": "DomainUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedDomainUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "DomainUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v22/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": (v25/*: any*/),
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
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "projectBuckets",
            "args": (v27/*: any*/),
            "concreteType": "ProjectUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedProjectUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v28/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Project",
                    "kind": "LinkedField",
                    "name": "project",
                    "plural": false,
                    "selections": (v25/*: any*/),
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
      {
        "condition": "skipUser",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "userBuckets",
            "args": (v29/*: any*/),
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
                  (v30/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v31/*: any*/)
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
      (v6/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/),
      (v11/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v9/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v10/*: any*/),
      (v1/*: any*/),
      (v5/*: any*/),
      (v12/*: any*/)
    ],
    "kind": "Operation",
    "name": "UsageBucketChartContentQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v13/*: any*/),
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v14/*: any*/),
              (v16/*: any*/),
              (v32/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipDomain",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "domainBuckets",
            "args": (v21/*: any*/),
            "concreteType": "DomainUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedDomainUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "DomainUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v22/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": (v33/*: any*/),
                    "storageKey": null
                  },
                  (v32/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "projectBuckets",
            "args": (v27/*: any*/),
            "concreteType": "ProjectUsageBucketPage",
            "kind": "LinkedField",
            "name": "scopedProjectUsageBuckets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectUsageBucket",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v28/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Project",
                    "kind": "LinkedField",
                    "name": "project",
                    "plural": false,
                    "selections": (v33/*: any*/),
                    "storageKey": null
                  },
                  (v32/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipUser",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "userBuckets",
            "args": (v29/*: any*/),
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
                  (v30/*: any*/),
                  (v23/*: any*/),
                  (v24/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v31/*: any*/),
                      (v32/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v32/*: any*/)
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
    "cacheID": "fe8d83bfb3e9c1a88573de74b1e3c491",
    "id": null,
    "metadata": {},
    "name": "UsageBucketChartContentQuery",
    "operationKind": "query",
    "text": "query UsageBucketChartContentQuery(\n  $resourceGroupId: UUID!\n  $domainIds: [UUID!]!\n  $projectIds: [UUID!]!\n  $userIds: [UUID!]!\n  $periodStart: DateFilter\n  $periodEnd: DateFilter\n  $skipResourceGroup: Boolean!\n  $skipDomain: Boolean!\n  $skipProject: Boolean!\n  $skipUser: Boolean!\n  $domainLimit: Int\n  $projectLimit: Int\n  $userLimit: Int\n) {\n  resourceGroup(id: $resourceGroupId) @skip(if: $skipResourceGroup) {\n    name\n    resourceInfo {\n      capacity {\n        slotName\n        quantity\n      }\n    }\n    id\n  }\n  domainBuckets: scopedDomainUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {domainId: {in: $domainIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $domainLimit) @skip(if: $skipDomain) {\n    items {\n      domainId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      domain {\n        name\n        id\n      }\n      id\n    }\n  }\n  projectBuckets: scopedProjectUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {projectId: {in: $projectIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $projectLimit) @skip(if: $skipProject) {\n    items {\n      projectId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      project {\n        name\n        id\n      }\n      id\n    }\n  }\n  userBuckets: scopedUserUsageBuckets(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {userId: {in: $userIds}, projectId: {in: $projectIds}, periodStart: $periodStart, periodEnd: $periodEnd}, orderBy: [{periodStart: ASC}], limit: $userLimit) @skip(if: $skipUser) {\n    items {\n      userId\n      periodStart\n      averageDailyUsage {\n        slotName\n        quantity\n      }\n      user {\n        email\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ac081d8ed3503d501fca6eb5b07839bd";

export default node;
