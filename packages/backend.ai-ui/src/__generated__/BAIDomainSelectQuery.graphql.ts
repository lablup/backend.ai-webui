/**
 * @generated SignedSource<<536c27f7f0c6d5428455f08037892333>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIDomainSelectQuery$variables = {
  limit: number;
};
export type BAIDomainSelectQuery$data = {
  readonly adminDomains: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIDomainSelectQuery = {
  response: BAIDomainSelectQuery$data;
  variables: BAIDomainSelectQuery$variables;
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
        "kind": "Literal",
        "name": "filter",
        "value": {
          "state": {
            "equals": "READY"
          }
        }
      },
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
    "concreteType": "DomainPage",
    "kind": "LinkedField",
    "name": "adminDomains",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Domain",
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
    "name": "BAIDomainSelectQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIDomainSelectQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "be7fe1ce9734f8f018ea6276ae66234d",
    "id": null,
    "metadata": {},
    "name": "BAIDomainSelectQuery",
    "operationKind": "query",
    "text": "query BAIDomainSelectQuery(\n  $limit: Int!\n) {\n  adminDomains(filter: {state: {equals: READY}}, orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "170c1323e001da5c0edb54677d46b8b8";

export default node;
