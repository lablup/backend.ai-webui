/**
 * @generated SignedSource<<fa159004ccc13eddb27fdf6571a60229>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIProjectResourcePolicySelectQuery$variables = {
  limit: number;
};
export type BAIProjectResourcePolicySelectQuery$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIProjectResourcePolicySelectQuery = {
  response: BAIProjectResourcePolicySelectQuery$data;
  variables: BAIProjectResourcePolicySelectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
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
      }
    ],
    "concreteType": "ResourcePolicyPage",
    "kind": "LinkedField",
    "name": "adminResourcePolicies",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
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
    "name": "BAIProjectResourcePolicySelectQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectResourcePolicySelectQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "eeeb005013b373cd44b4f6a289bcf489",
    "id": null,
    "metadata": {},
    "name": "BAIProjectResourcePolicySelectQuery",
    "operationKind": "query",
    "text": "query BAIProjectResourcePolicySelectQuery(\n  $limit: Int!\n) {\n  adminResourcePolicies(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "40ab4355269ec1ae12f0bc03eb181650";

export default node;
