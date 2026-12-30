/**
 * @generated SignedSource<<729534ac69fd03602e551e0ec1094781>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type MyHeldPermissionsInput = {
  items: ReadonlyArray<HeldPermissionQueryInput>;
};
export type HeldPermissionQueryInput = {
  entityType: string;
  scopeId: string;
  scopeType: string;
};
export type useAppUpdatePermissionsQuery$variables = {
  input: MyHeldPermissionsInput;
};
export type useAppUpdatePermissionsQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type useAppUpdatePermissionsQuery = {
  response: useAppUpdatePermissionsQuery$data;
  variables: useAppUpdatePermissionsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useAppUpdatePermissionsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppUpdatePermissionsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "61b7c68713bb911a1a7c2852b2ff613a",
    "id": null,
    "metadata": {},
    "name": "useAppUpdatePermissionsQuery",
    "operationKind": "query",
    "text": "query useAppUpdatePermissionsQuery(\n  $input: MyHeldPermissionsInput!\n) {\n  myHeldPermissions(input: $input) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9a2a652280fdbd5805dd6f9d6626b65a";

export default node;
