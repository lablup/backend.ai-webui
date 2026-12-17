/**
 * @generated SignedSource<<2084233010294f86d074d43bd7472927>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIDomainSelectV2Query$variables = {
  limit: number;
};
export type BAIDomainSelectV2Query$data = {
  readonly adminDomains: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIDomainSelectV2Query = {
  response: BAIDomainSelectV2Query$data;
  variables: BAIDomainSelectV2Query$variables;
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
    "name": "BAIDomainSelectV2Query",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIDomainSelectV2Query",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "91d4fe6e5faacb11951c65f9e6020d18",
    "id": null,
    "metadata": {},
    "name": "BAIDomainSelectV2Query",
    "operationKind": "query",
    "text": "query BAIDomainSelectV2Query(\n  $limit: Int!\n) {\n  adminDomains(filter: {state: {equals: READY}}, orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0da943e3f9cfe86c8aa01ef48522c3be";

export default node;
