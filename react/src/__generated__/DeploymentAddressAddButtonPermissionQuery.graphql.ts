/**
 * @generated SignedSource<<1f1bac0ca0c40089c3e89c6417930b53>>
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
  hasDeployment: boolean;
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
  "name": "hasDeployment"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "items"
},
v2 = [
  {
    "condition": "hasDeployment",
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
    "cacheID": "52a8b7def8b7d9b256181ba3c1535aca",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddButtonPermissionQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressAddButtonPermissionQuery(\n  $items: [HeldPermissionQueryInput!]!\n  $hasDeployment: Boolean!\n) {\n  myHeldPermissions(input: {items: $items}) @include(if: $hasDeployment) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7678919d2d055f3d4f990ac03343fa80";

export default node;
