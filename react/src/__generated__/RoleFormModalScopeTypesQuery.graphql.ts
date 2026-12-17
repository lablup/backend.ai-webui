/**
 * @generated SignedSource<<2912b88eb8bafa870bd1de22a83fdfa8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RoleFormModalScopeTypesQuery$variables = Record<PropertyKey, never>;
export type RoleFormModalScopeTypesQuery$data = {
  readonly permissionMatrix: {
    readonly items: ReadonlyArray<{
      readonly scopeType: string;
    }>;
  };
};
export type RoleFormModalScopeTypesQuery = {
  response: RoleFormModalScopeTypesQuery$data;
  variables: RoleFormModalScopeTypesQuery$variables;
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
    "name": "RoleFormModalScopeTypesQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RoleFormModalScopeTypesQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "badbfc7c099dea80e2cb65d3ae5e3711",
    "id": null,
    "metadata": {},
    "name": "RoleFormModalScopeTypesQuery",
    "operationKind": "query",
    "text": "query RoleFormModalScopeTypesQuery {\n  permissionMatrix {\n    items {\n      scopeType\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3447f93b2634097aa434ec73ab35bfbc";

export default node;
