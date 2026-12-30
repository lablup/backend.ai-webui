/**
 * @generated SignedSource<<1063e064f376503fd8e39684d38384ef>>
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
export type AppAddressTokenTablePermissionsQuery$variables = {
  input: MyHeldPermissionsInput;
};
export type AppAddressTokenTablePermissionsQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type AppAddressTokenTablePermissionsQuery = {
  response: AppAddressTokenTablePermissionsQuery$data;
  variables: AppAddressTokenTablePermissionsQuery$variables;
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
    "name": "AppAddressTokenTablePermissionsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressTokenTablePermissionsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "63710e713c3bef3d41650af49bcc974d",
    "id": null,
    "metadata": {},
    "name": "AppAddressTokenTablePermissionsQuery",
    "operationKind": "query",
    "text": "query AppAddressTokenTablePermissionsQuery(\n  $input: MyHeldPermissionsInput!\n) {\n  myHeldPermissions(input: $input) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c48f4f4b479fdb16516da645f9d048c2";

export default node;
