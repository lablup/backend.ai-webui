/**
 * @generated SignedSource<<1337203fb7180c36e2c504198f7223b7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StoragePolicyV2Mutation$variables = {
  id: string;
};
export type StoragePolicyV2Mutation$data = {
  readonly purgeStoragePolicy: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type StoragePolicyV2Mutation = {
  response: StoragePolicyV2Mutation$data;
  variables: StoragePolicyV2Mutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "StoragePolicy",
    "kind": "LinkedField",
    "name": "purgeStoragePolicy",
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
    "name": "StoragePolicyV2Mutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "StoragePolicyV2Mutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1d3562940be523813d08fc6b9d9fae1e",
    "id": null,
    "metadata": {},
    "name": "StoragePolicyV2Mutation",
    "operationKind": "mutation",
    "text": "mutation StoragePolicyV2Mutation(\n  $id: UUID!\n) {\n  purgeStoragePolicy(id: $id) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "07bff5361b6a898a835846b35af62ed6";

export default node;
