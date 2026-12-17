/**
 * @generated SignedSource<<58e445519b1c3bc8212c8f33d036bf2e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type DomainFairShareOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  fairShareFactor?: OrderDirection | null | undefined;
};
export type DomainFairShareStepQuery$variables = {
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<DomainFairShareOrderBy> | null | undefined;
  resourceGroupId: string;
};
export type DomainFairShareStepQuery$data = {
  readonly domainFairShares: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"DomainFairShareTableFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ResourceGroupFragment" | "ResourceGroupSchedulerTypeAlertFragment">;
  } | null | undefined;
};
export type DomainFairShareStepQuery = {
  response: DomainFairShareStepQuery$data;
  variables: DomainFairShareStepQuery$variables;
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
  "name": "resourceGroupId"
},
v4 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v5 = [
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
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DomainFairShareStepQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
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
          "alias": "domainFairShares",
          "args": (v5/*: any*/),
          "concreteType": "DomainFairSharePage",
          "kind": "LinkedField",
          "name": "scopedDomainFairShares",
          "plural": false,
          "selections": [
            (v6/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "DomainFairShare",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "DomainFairShareTableFragment"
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
      (v3/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "DomainFairShareStepQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v7/*: any*/),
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
              (v8/*: any*/)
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
          (v8/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": "domainFairShares",
        "args": (v5/*: any*/),
        "concreteType": "DomainFairSharePage",
        "kind": "LinkedField",
        "name": "scopedDomainFairShares",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DomainFairShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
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
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": [
                  (v7/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "state",
                    "storageKey": null
                  },
                  (v8/*: any*/)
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
                "selections": [
                  (v7/*: any*/),
                  (v8/*: any*/)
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
    "cacheID": "9ef1943de8ee91b1d47729d0a67d3ade",
    "id": null,
    "metadata": {},
    "name": "DomainFairShareStepQuery",
    "operationKind": "query",
    "text": "query DomainFairShareStepQuery(\n  $resourceGroupId: UUID!\n  $orderBy: [DomainFairShareOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  resourceGroup(id: $resourceGroupId) {\n    ...ResourceGroupSchedulerTypeAlertFragment\n    ...FairShareWeightSettingModal_ResourceGroupFragment\n    id\n  }\n  domainFairShares: scopedDomainFairShares(scope: {resourceGroupIds: [$resourceGroupId]}, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...DomainFairShareTableFragment\n      id\n    }\n  }\n}\n\nfragment DomainFairShareTableFragment on DomainFairShare {\n  id\n  domainId\n  weight\n  effectiveWeight\n  calculationSnapshot {\n    fairShareFactor\n    averageDailyDecayedUsage {\n      slotName\n      quantity\n    }\n  }\n  createdAt\n  updatedAt\n  domain {\n    name\n    state\n    id\n  }\n  ...DomainResourceGroupWarningIconFragment\n  ...FairShareWeightSettingModal_DomainFragment\n  ...UsageBucketModal_DomainFragment\n}\n\nfragment DomainResourceGroupAlertFragment on DomainFairShare {\n  resourceGroupId\n  domainId\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment DomainResourceGroupWarningIconFragment on DomainFairShare {\n  resourceGroupId\n  domainId\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment FairShareWeightSettingModal_DomainFragment on DomainFairShare {\n  domainId\n  weight\n  domain {\n    name\n    id\n  }\n  ...DomainResourceGroupAlertFragment\n}\n\nfragment FairShareWeightSettingModal_ResourceGroupFragment on ResourceGroup {\n  entityId\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment ResourceGroupSchedulerTypeAlertFragment on ResourceGroup {\n  name\n  schedulingProfile {\n    scheduler\n    id\n  }\n}\n\nfragment UsageBucketChartContent_DomainFragment on DomainFairShare {\n  id\n  resourceGroupId\n  domainId\n}\n\nfragment UsageBucketModal_DomainFragment on DomainFairShare {\n  id\n  domain {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  ...UsageBucketChartContent_DomainFragment\n}\n"
  }
};
})();

(node as any).hash = "98987d3c86fde82c4d4dd1472c4f1c03";

export default node;
