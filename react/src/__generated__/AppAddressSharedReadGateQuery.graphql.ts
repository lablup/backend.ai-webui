/**
 * @generated SignedSource<<3b9856565c0ead9f035be571cc638981>>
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
export type AppAddressSharedReadGateQuery$variables = {
  input: MyHeldPermissionsInput;
};
export type AppAddressSharedReadGateQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type AppAddressSharedReadGateQuery = {
  response: AppAddressSharedReadGateQuery$data;
  variables: AppAddressSharedReadGateQuery$variables;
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
    "name": "AppAddressSharedReadGateQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressSharedReadGateQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f5fda6f06e879871e02b10ccf73f38ea",
    "id": null,
    "metadata": {},
    "name": "AppAddressSharedReadGateQuery",
    "operationKind": "query",
    "text": "query AppAddressSharedReadGateQuery(\n  $input: MyHeldPermissionsInput!\n) {\n  myHeldPermissions(input: $input) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "44bab81d706bcc4603de28c21aba4ecf";

export default node;
