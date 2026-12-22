/**
 * @generated SignedSource<<21eaac628a471b4c89a5b19bbdee1691>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SSHKeyListQuery$variables = Record<PropertyKey, never>;
export type SSHKeyListQuery$data = {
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
export type SSHKeyListQuery = {
  response: SSHKeyListQuery$data;
  variables: SSHKeyListQuery$variables;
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
    "name": "SSHKeyListQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "SSHKeyListQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "e9b74ebfe716d952923150f8f9414989",
    "id": null,
    "metadata": {},
    "name": "SSHKeyListQuery",
    "operationKind": "query",
    "text": "query SSHKeyListQuery {\n  mySshKeys(orderBy: [{createdAt: ASC}], limit: 100) {\n    items {\n      id\n      fieldId\n      publicKey\n      isDefault\n      createdAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b83589958227a0a5f05f89348000db80";

export default node;
