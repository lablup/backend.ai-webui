/**
 * @generated SignedSource<<7202ffffa69c305c95300720411d3993>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type HeldPermissionQueryInput = {
  entityType: string;
  scopeId: string;
  scopeType: string;
};
export type DeploymentAddressAddButtonPermissionQuery$variables = {
  hasApps: boolean;
  items: ReadonlyArray<HeldPermissionQueryInput>;
};
export type DeploymentAddressAddButtonPermissionQuery$data = {
  readonly myHeldPermissions?: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type DeploymentAddressAddButtonPermissionQuery = {
  response: DeploymentAddressAddButtonPermissionQuery$data;
  variables: DeploymentAddressAddButtonPermissionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasApps"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "items"
},
v2 = [
  {
    "condition": "hasApps",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "items",
                "variableName": "items"
              }
            ],
            "kind": "ObjectValue",
            "name": "input"
          }
        ],
        "concreteType": "MyHeldPermissionsPayload",
        "kind": "LinkedField",
        "name": "myHeldPermissions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "HeldPermission",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "permissions",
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
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddressAddButtonPermissionQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentAddressAddButtonPermissionQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "b3e12b3bae513595e5190cdcb8ce2fa3",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddButtonPermissionQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressAddButtonPermissionQuery(\n  $items: [HeldPermissionQueryInput!]!\n  $hasApps: Boolean!\n) {\n  myHeldPermissions(input: {items: $items}) @include(if: $hasApps) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "eab7675d04be8bcd395fdbc49656889d";

export default node;
