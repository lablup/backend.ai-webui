/**
 * @generated SignedSource<<359bb32f8698d21091a51baef8987c8f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useGetAvailableFolderNameQuery$variables = {
  name: string;
};
export type useGetAvailableFolderNameQuery$data = {
  readonly myVFolders: {
    readonly totalCount: number;
  };
};
export type useGetAvailableFolderNameQuery = {
  response: useGetAvailableFolderNameQuery$data;
  variables: useGetAvailableFolderNameQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "name"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "name"
              }
            ],
            "kind": "ObjectValue",
            "name": "name"
          },
          {
            "kind": "Literal",
            "name": "state",
            "value": {
              "in": [
                "CREATING",
                "READY",
                "FAILED",
                "DELETED",
                "PURGING"
              ]
            }
          }
        ],
        "kind": "ObjectValue",
        "name": "filter"
      }
    ],
    "concreteType": "VFolderPage",
    "kind": "LinkedField",
    "name": "myVFolders",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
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
    "name": "useGetAvailableFolderNameQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useGetAvailableFolderNameQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "437ea39bc2bbf7fe117170a3e9769831",
    "id": null,
    "metadata": {},
    "name": "useGetAvailableFolderNameQuery",
    "operationKind": "query",
    "text": "query useGetAvailableFolderNameQuery(\n  $name: String!\n) {\n  myVFolders(filter: {name: {equals: $name}, state: {in: [CREATING, READY, FAILED, DELETED, PURGING]}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "74892cd4c86f4064e114ba3e7e724c77";

export default node;
