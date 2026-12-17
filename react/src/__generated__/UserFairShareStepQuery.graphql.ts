/**
 * @generated SignedSource<<4c012a77cd7fa5efc9b4b4e83e391610>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type UserFairShareOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  fairShareFactor?: OrderDirection | null | undefined;
};
export type UserFairShareStepQuery$variables = {
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<UserFairShareOrderBy> | null | undefined;
  projectId: string;
  resourceGroupId: string;
};
export type UserFairShareStepQuery$data = {
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ResourceGroupFragment" | "ResourceGroupSchedulerTypeAlertFragment">;
  } | null | undefined;
  readonly userFairShares: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"UserFairShareTableFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type UserFairShareStepQuery = {
  response: UserFairShareStepQuery$data;
  variables: UserFairShareStepQuery$variables;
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
  "name": "orderBy"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v6 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "equals",
            "variableName": "projectId"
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
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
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
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v10 = [
  (v8/*: any*/),
  (v9/*: any*/)
];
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
    "name": "UserFairShareStepQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ResourceGroupSchedulerTypeAlertFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "FairShareWeightSettingModal_ResourceGroupFragment"
          }
        ],
        "storageKey": null
      },
      {
        "kind": "RequiredField",
        "field": {
          "alias": "userFairShares",
          "args": (v6/*: any*/),
          "concreteType": "UserFairSharePage",
          "kind": "LinkedField",
          "name": "scopedUserFairShares",
          "plural": false,
          "selections": [
            (v7/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "UserFairShare",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "UserFairShareTableFragment"
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "action": "THROW"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "UserFairShareStepQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v8/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "scheduler",
                "storageKey": null
              },
              (v9/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v9/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": "userFairShares",
        "args": (v6/*: any*/),
        "concreteType": "UserFairSharePage",
        "kind": "LinkedField",
        "name": "scopedUserFairShares",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "UserFairShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "weight",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "effectiveWeight",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "FairShareCalculationSnapshot",
                "kind": "LinkedField",
                "name": "calculationSnapshot",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fairShareFactor",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "averageDailyDecayedUsage",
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
                  }
                ],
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
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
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
                    "name": "email",
                    "storageKey": null
                  },
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "userId",
                "storageKey": null
              },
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
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "domainId",
                    "storageKey": null
                  },
                  (v9/*: any*/),
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": (v10/*: any*/),
                    "storageKey": null
                  }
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
                "selections": (v10/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "resourceGroupId",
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
    "cacheID": "3da253f22e8a20105be669e2bc106dfb",
    "id": null,
    "metadata": {},
    "name": "UserFairShareStepQuery",
    "operationKind": "query",
    "text": "query UserFairShareStepQuery(\n  $resourceGroupId: UUID!\n  $projectId: UUID!\n  $orderBy: [UserFairShareOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  resourceGroup(id: $resourceGroupId) {\n    ...ResourceGroupSchedulerTypeAlertFragment\n    ...FairShareWeightSettingModal_ResourceGroupFragment\n    id\n  }\n  userFairShares: scopedUserFairShares(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {projectId: {equals: $projectId}}, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...UserFairShareTableFragment\n      id\n    }\n  }\n}\n\nfragment FairShareWeightSettingModal_ResourceGroupFragment on ResourceGroup {\n  entityId\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment FairShareWeightSettingModal_UserFragment on UserFairShare {\n  userId\n  projectId\n  weight\n  user {\n    email\n    id\n  }\n  project {\n    domainId\n    id\n  }\n}\n\nfragment ResourceGroupSchedulerTypeAlertFragment on ResourceGroup {\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment UsageBucketChartContent_UserFragment on UserFairShare {\n  id\n  resourceGroupId\n  userId\n  projectId\n}\n\nfragment UsageBucketModal_UserFragment on UserFairShare {\n  id\n  resourceGroup {\n    name\n    id\n  }\n  project {\n    name\n    domain {\n      name\n      id\n    }\n    id\n  }\n  user {\n    email\n    id\n  }\n  ...UsageBucketChartContent_UserFragment\n}\n\nfragment UserFairShareTableFragment on UserFairShare {\n  id\n  weight\n  effectiveWeight\n  calculationSnapshot {\n    fairShareFactor\n    averageDailyDecayedUsage {\n      slotName\n      quantity\n    }\n  }\n  createdAt\n  updatedAt\n  user {\n    username\n    email\n    id\n  }\n  ...FairShareWeightSettingModal_UserFragment\n  ...UsageBucketModal_UserFragment\n}\n"
  }
};
})();

(node as any).hash = "3e120113a57b284b315c4cd14b9c5a0c";

export default node;
