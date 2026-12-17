/**
 * @generated SignedSource<<d3d90f13eb81370d45f299cf4b1d3c95>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RBACPermissionGridMatrixQuery$variables = Record<PropertyKey, never>;
export type RBACPermissionGridMatrixQuery$data = {
  readonly permissionMatrix: {
    readonly items: ReadonlyArray<{
      readonly entityType: string;
      readonly permissions: ReadonlyArray<PermissionBit>;
      readonly scopeType: string;
    }>;
  };
};
export type RBACPermissionGridMatrixQuery = {
  response: RBACPermissionGridMatrixQuery$data;
  variables: RBACPermissionGridMatrixQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "PermissionMatrix",
    "kind": "LinkedField",
    "name": "permissionMatrix",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "PermissionMatrixRow",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "scopeType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityType",
            "storageKey": null
          },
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
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RBACPermissionGridMatrixQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RBACPermissionGridMatrixQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "ccfee0a1da94744fdfed08fdcd96c275",
    "id": null,
    "metadata": {},
    "name": "RBACPermissionGridMatrixQuery",
    "operationKind": "query",
    "text": "query RBACPermissionGridMatrixQuery {\n  permissionMatrix {\n    items {\n      scopeType\n      entityType\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8d20858cbda33c47c68ca7296f44bd9a";

export default node;
