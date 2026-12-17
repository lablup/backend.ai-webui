/**
 * @generated SignedSource<<16e496a16bffdf5d80b4c73d41536055>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIObjectStorageSelectValueQuery$variables = {
  id: string;
  skipSelected: boolean;
};
export type BAIObjectStorageSelectValueQuery$data = {
  readonly artifactStorage?: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  } | null | undefined;
};
export type BAIObjectStorageSelectValueQuery = {
  response: BAIObjectStorageSelectValueQuery$data;
  variables: BAIObjectStorageSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skipSelected"
  }
],
v1 = [
  {
    "condition": "skipSelected",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "id",
            "variableName": "id"
          }
        ],
        "concreteType": "ArtifactStorage",
        "kind": "LinkedField",
        "name": "artifactStorage",
        "plural": false,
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
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIObjectStorageSelectValueQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIObjectStorageSelectValueQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "18775521cc7427193318aaaa357801a7",
    "id": null,
    "metadata": {},
    "name": "BAIObjectStorageSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIObjectStorageSelectValueQuery(\n  $id: UUID!\n  $skipSelected: Boolean!\n) {\n  artifactStorage(id: $id) @skip(if: $skipSelected) {\n    id\n    entityId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "f8ccc7c68607c3165d60466506ed2e00";

export default node;
