/**
 * @generated SignedSource<<587425a77b7ba0519595db7be8c8c01c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderNodesV2DeleteMutation$variables = {
  vfolderId: string;
};
export type VFolderNodesV2DeleteMutation$data = {
  readonly deleteVFolder: {
    readonly deletedAt: string | null | undefined;
    readonly desiredState: VFolderDesiredState | null | undefined;
    readonly id: string;
    readonly state: VFolderState;
  };
};
export type VFolderNodesV2DeleteMutation = {
  response: VFolderNodesV2DeleteMutation$data;
  variables: VFolderNodesV2DeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "vfolderId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "vfolderId"
      }
    ],
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "deleteVFolder",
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
        "name": "state",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "desiredState",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "deletedAt",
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
    "name": "VFolderNodesV2DeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "VFolderNodesV2DeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c6dfda3208e25d51c6e4fa95290b695d",
    "id": null,
    "metadata": {},
    "name": "VFolderNodesV2DeleteMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderNodesV2DeleteMutation(\n  $vfolderId: UUID!\n) {\n  deleteVFolder(id: $vfolderId) {\n    id\n    state\n    desiredState\n    deletedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "ffdc68640c0644be79b3edf16ad8a17e";

export default node;
