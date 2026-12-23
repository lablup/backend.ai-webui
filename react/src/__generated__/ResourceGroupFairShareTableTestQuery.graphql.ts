/**
 * @generated SignedSource<<1d4d23693522674dc099105c5c4a7824>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupFairShareTableTestQuery$variables = {
  id: string;
};
export type ResourceGroupFairShareTableTestQuery$data = {
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupFairShareTableFragment" | "ResourceGroupSchedulerTypeAlertFragment">;
  } | null | undefined;
};
export type ResourceGroupFairShareTableTestQuery = {
  response: ResourceGroupFairShareTableTestQuery$data;
  variables: ResourceGroupFairShareTableTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v6 = [
  (v5/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupFairShareTableTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ResourceGroupFairShareTableFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ResourceGroupSchedulerTypeAlertFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupFairShareTableTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isActive",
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
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "SchedulingFairShare",
                "kind": "LinkedField",
                "name": "fairShare",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "halfLifeDays",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "lookbackDays",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "defaultWeight",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "FairShareResourceWeight",
                    "kind": "LinkedField",
                    "name": "resourceWeights",
                    "plural": true,
                    "selections": [
                      (v5/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "weight",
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
                "name": "scheduler",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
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
                "selections": (v6/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceSlotQuantity",
                "kind": "LinkedField",
                "name": "used",
                "plural": true,
                "selections": (v6/*: any*/),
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
    "cacheID": "4d2e049d0d1f2a841273d19db82b72ab",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupFairShareTableTestQuery",
    "operationKind": "query",
    "text": "query ResourceGroupFairShareTableTestQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    ...ResourceGroupFairShareTableFragment\n    ...ResourceGroupSchedulerTypeAlertFragment\n    id\n  }\n}\n\nfragment ResourceGroupFairShareTableFragment on ResourceGroup {\n  id\n  entityId\n  name\n  isActive\n  createdAt\n  schedulingProfile {\n    id\n    entityId\n    name\n    fairShare {\n      halfLifeDays\n      lookbackDays\n      defaultWeight\n      resourceWeights {\n        slotName\n        weight\n      }\n    }\n  }\n  resourceInfo {\n    capacity {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n\nfragment ResourceGroupSchedulerTypeAlertFragment on ResourceGroup {\n  name\n  schedulingProfile {\n    entityId\n    scheduler\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "954750bc42aa944a9da513a86193c37e";

export default node;
