/**
 * @generated SignedSource<<c5edbf02001a1fe0b277b2bc9df4b91c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ProjectFairShareOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  fairShareFactor?: OrderDirection | null | undefined;
};
export type ProjectFairShareStepQuery$variables = {
  domainId: string;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<ProjectFairShareOrderBy> | null | undefined;
  resourceGroupId: string;
};
export type ProjectFairShareStepQuery$data = {
  readonly projectFairShares: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ProjectFairShareTableFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ResourceGroupFragment" | "ResourceGroupSchedulerTypeAlertFragment">;
  } | null | undefined;
};
export type ProjectFairShareStepQuery = {
  response: ProjectFairShareStepQuery$data;
  variables: ProjectFairShareStepQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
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
            "variableName": "domainId"
          }
        ],
        "kind": "ObjectValue",
        "name": "domainId"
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
    "name": "ProjectFairShareStepQuery",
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
          "alias": "projectFairShares",
          "args": (v6/*: any*/),
          "concreteType": "ProjectFairSharePage",
          "kind": "LinkedField",
          "name": "scopedProjectFairShares",
          "plural": false,
          "selections": [
            (v7/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ProjectFairShare",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "ProjectFairShareTableFragment"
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
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ProjectFairShareStepQuery",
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
        "alias": "projectFairShares",
        "args": (v6/*: any*/),
        "concreteType": "ProjectFairSharePage",
        "kind": "LinkedField",
        "name": "scopedProjectFairShares",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ProjectFairShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v9/*: any*/),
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
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "project",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "state",
                    "storageKey": null
                  },
                  (v9/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "domainId",
                    "storageKey": null
                  },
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
                "kind": "ScalarField",
                "name": "resourceGroupId",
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
    "cacheID": "8c56e423d54eea857d766fd59367e1ef",
    "id": null,
    "metadata": {},
    "name": "ProjectFairShareStepQuery",
    "operationKind": "query",
    "text": "query ProjectFairShareStepQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n  $orderBy: [ProjectFairShareOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  resourceGroup(id: $resourceGroupId) {\n    ...ResourceGroupSchedulerTypeAlertFragment\n    ...FairShareWeightSettingModal_ResourceGroupFragment\n    id\n  }\n  projectFairShares: scopedProjectFairShares(scope: {resourceGroupIds: [$resourceGroupId]}, filter: {domainId: {equals: $domainId}}, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...ProjectFairShareTableFragment\n      id\n    }\n  }\n}\n\nfragment FairShareWeightSettingModal_ProjectFragment on ProjectFairShare {\n  projectId\n  weight\n  project {\n    name\n    id\n  }\n  ...ProjectResourceGroupAlertFragment\n}\n\nfragment FairShareWeightSettingModal_ResourceGroupFragment on ResourceGroup {\n  entityId\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment ProjectFairShareTableFragment on ProjectFairShare {\n  id\n  projectId\n  weight\n  effectiveWeight\n  calculationSnapshot {\n    fairShareFactor\n    averageDailyDecayedUsage {\n      slotName\n      quantity\n    }\n  }\n  createdAt\n  updatedAt\n  project {\n    name\n    state\n    id\n  }\n  ...ProjectResourceGroupWarningIconFragment\n  ...FairShareWeightSettingModal_ProjectFragment\n  ...UsageBucketModal_ProjectFragment\n}\n\nfragment ProjectResourceGroupAlertFragment on ProjectFairShare {\n  resourceGroupId\n  projectId\n  project {\n    domainId\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment ProjectResourceGroupWarningIconFragment on ProjectFairShare {\n  resourceGroupId\n  projectId\n  project {\n    domainId\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment ResourceGroupSchedulerTypeAlertFragment on ResourceGroup {\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment UsageBucketChartContent_ProjectFragment on ProjectFairShare {\n  id\n  resourceGroupId\n  projectId\n  project {\n    domainId\n    id\n  }\n}\n\nfragment UsageBucketModal_ProjectFragment on ProjectFairShare {\n  id\n  resourceGroup {\n    name\n    id\n  }\n  project {\n    name\n    domain {\n      name\n      id\n    }\n    id\n  }\n  ...UsageBucketChartContent_ProjectFragment\n}\n"
  }
};
})();

(node as any).hash = "a1789621b51b36aa85498ac1fafdecf0";

export default node;
