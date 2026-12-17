/**
 * @generated SignedSource<<b863b29fc5195794ca163b8940d9676f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RBACManagementPageScopeTypesQuery$variables = Record<PropertyKey, never>;
export type RBACManagementPageScopeTypesQuery$data = {
  readonly permissionMatrix: {
    readonly items: ReadonlyArray<{
      readonly scopeType: string;
    }>;
  };
};
export type RBACManagementPageScopeTypesQuery = {
  response: RBACManagementPageScopeTypesQuery$data;
  variables: RBACManagementPageScopeTypesQuery$variables;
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
    "name": "RBACManagementPageScopeTypesQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RBACManagementPageScopeTypesQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "cbf218b6c8f9a8f5801c5690af240024",
    "id": null,
    "metadata": {},
    "name": "RBACManagementPageScopeTypesQuery",
    "operationKind": "query",
    "text": "query RBACManagementPageScopeTypesQuery {\n  permissionMatrix {\n    items {\n      scopeType\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dffa0399948b53671e3b5bb88f2bd56c";

export default node;
