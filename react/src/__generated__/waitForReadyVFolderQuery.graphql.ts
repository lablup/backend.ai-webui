/**
 * @generated SignedSource<<6800066ca13f96e70953c8a70b37e37a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type waitForReadyVFolderQuery$variables = {
  id: string;
};
export type waitForReadyVFolderQuery$data = {
  readonly vfolder: {
    readonly entityId: string;
    readonly id: string;
    readonly state: VFolderState;
  } | null | undefined;
};
export type waitForReadyVFolderQuery = {
  response: waitForReadyVFolderQuery$data;
  variables: waitForReadyVFolderQuery$variables;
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
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "vfolder",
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
        "name": "state",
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
    "name": "waitForReadyVFolderQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "waitForReadyVFolderQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "08862f2361c9aa6aaeb5fdaca3c72948",
    "id": null,
    "metadata": {},
    "name": "waitForReadyVFolderQuery",
    "operationKind": "query",
    "text": "query waitForReadyVFolderQuery(\n  $id: UUID!\n) {\n  vfolder(id: $id) {\n    id\n    entityId\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "76c16200cc6506b7f62cd71cb6f720ac";

export default node;
