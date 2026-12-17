/**
 * @generated SignedSource<<21231680df35cb5a736220729e1c617c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourcePolicyNameSelectQuery$variables = {
  limit: number;
};
export type ResourcePolicyNameSelectQuery$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type ResourcePolicyNameSelectQuery = {
  response: ResourcePolicyNameSelectQuery$data;
  variables: ResourcePolicyNameSelectQuery$variables;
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
    "name": "ResourcePolicyNameSelectQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePolicyNameSelectQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "14f8ce880e7fce0acadaf6a062315465",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyNameSelectQuery",
    "operationKind": "query",
    "text": "query ResourcePolicyNameSelectQuery(\n  $limit: Int!\n) {\n  adminResourcePolicies(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "60046a4db4a54425372386ef085cb724";

export default node;
