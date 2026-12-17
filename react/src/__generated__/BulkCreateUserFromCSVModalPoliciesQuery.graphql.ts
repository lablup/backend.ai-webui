/**
 * @generated SignedSource<<f22c7354fa1cc89ba8c3f9496a8523f7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BulkCreateUserFromCSVModalPoliciesQuery$variables = {
  limit: number;
  offset: number;
};
export type BulkCreateUserFromCSVModalPoliciesQuery$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type BulkCreateUserFromCSVModalPoliciesQuery = {
  response: BulkCreateUserFromCSVModalPoliciesQuery$data;
  variables: BulkCreateUserFromCSVModalPoliciesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BulkCreateUserFromCSVModalPoliciesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BulkCreateUserFromCSVModalPoliciesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "33384e37ea2d5f7da8b2914d4f95a072",
    "id": null,
    "metadata": {},
    "name": "BulkCreateUserFromCSVModalPoliciesQuery",
    "operationKind": "query",
    "text": "query BulkCreateUserFromCSVModalPoliciesQuery(\n  $limit: Int!\n  $offset: Int!\n) {\n  adminResourcePolicies(orderBy: [{name: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f888776753e29548f96dec13b0b1d858";

export default node;
