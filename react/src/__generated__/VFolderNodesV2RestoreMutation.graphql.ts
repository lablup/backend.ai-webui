/**
 * @generated SignedSource<<2b56df96eab5af1d50ff4b58f81007f6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderNodesV2RestoreMutation$variables = {
  vfolderId: string;
};
export type VFolderNodesV2RestoreMutation$data = {
  readonly restoreVFolder: {
    readonly deletedAt: string | null | undefined;
    readonly desiredState: VFolderDesiredState | null | undefined;
    readonly id: string;
    readonly state: VFolderState;
  };
};
export type VFolderNodesV2RestoreMutation = {
  response: VFolderNodesV2RestoreMutation$data;
  variables: VFolderNodesV2RestoreMutation$variables;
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
    "name": "restoreVFolder",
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
    "name": "VFolderNodesV2RestoreMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "VFolderNodesV2RestoreMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0d0a447aa8338743031fabf45b70c0cc",
    "id": null,
    "metadata": {},
    "name": "VFolderNodesV2RestoreMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderNodesV2RestoreMutation(\n  $vfolderId: UUID!\n) {\n  restoreVFolder(id: $vfolderId) {\n    id\n    state\n    desiredState\n    deletedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "a28a3d4691e3f484347b6b72d132cb93";

export default node;
