/**
 * @generated SignedSource<<c944884cd9b95e780fd88df4b469cddc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SSHKeypairManagementModalQuery$variables = Record<PropertyKey, never>;
export type SSHKeypairManagementModalQuery$data = {
  readonly mySshKeys: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly fieldId: string;
      readonly id: string;
      readonly isDefault: boolean;
      readonly publicKey: string;
    }>;
  };
};
export type SSHKeypairManagementModalQuery = {
  response: SSHKeypairManagementModalQuery$data;
  variables: SSHKeypairManagementModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "limit",
        "value": 100
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "createdAt": "ASC"
          }
        ]
      }
    ],
    "concreteType": "SSHKeyPage",
    "kind": "LinkedField",
    "name": "mySshKeys",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "SSHKey",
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
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "publicKey",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isDefault",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "createdAt",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": "mySshKeys(limit:100,orderBy:[{\"createdAt\":\"ASC\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "SSHKeypairManagementModalQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "SSHKeypairManagementModalQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "7688344c4b9612f66a0f0eb52c4a15e1",
    "id": null,
    "metadata": {},
    "name": "SSHKeypairManagementModalQuery",
    "operationKind": "query",
    "text": "query SSHKeypairManagementModalQuery {\n  mySshKeys(orderBy: [{createdAt: ASC}], limit: 100) {\n    items {\n      id\n      fieldId\n      publicKey\n      isDefault\n      createdAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "17f4ed7c6da06953c6009b2c3b751341";

export default node;
