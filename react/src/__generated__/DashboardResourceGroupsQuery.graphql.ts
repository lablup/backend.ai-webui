/**
 * @generated SignedSource<<332c2ac8eb4f0232229e26c4d8105f10>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourceGroupScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type DashboardResourceGroupsQuery$variables = {
  hasScope: boolean;
  limit: number;
  scope: ResourceGroupScope;
};
export type DashboardResourceGroupsQuery$data = {
  readonly scopedResourceGroups?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly resourceInfo: {
        readonly capacity: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type DashboardResourceGroupsQuery = {
  response: DashboardResourceGroupsQuery$data;
  variables: DashboardResourceGroupsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasScope"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v3 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v7 = {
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
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DashboardResourceGroupsQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v3/*: any*/),
              "concreteType": "ResourceGroupPage",
              "kind": "LinkedField",
              "name": "scopedResourceGroups",
              "plural": false,
              "selections": [
                (v4/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "ResourceGroup",
                  "kind": "LinkedField",
                  "name": "items",
                  "plural": true,
                  "selections": [
                    (v5/*: any*/),
                    (v6/*: any*/),
                    (v7/*: any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            "to": "RESULT"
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
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "DashboardResourceGroupsQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v5/*: any*/),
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
    "cacheID": "5edbd8e792b041865b06a4e831f70c8b",
    "id": null,
    "metadata": {},
    "name": "DashboardResourceGroupsQuery",
    "operationKind": "query",
    "text": "query DashboardResourceGroupsQuery(\n  $scope: ResourceGroupScope!\n  $limit: Int!\n  $hasScope: Boolean!\n) {\n  scopedResourceGroups(scope: $scope, orderBy: [{name: ASC}], limit: $limit) @include(if: $hasScope) {\n    totalCount\n    items {\n      entityId\n      name\n      resourceInfo {\n        capacity {\n          slotName\n          quantity\n        }\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "569883e0104f2a9a90109294a8e62c20";

export default node;
