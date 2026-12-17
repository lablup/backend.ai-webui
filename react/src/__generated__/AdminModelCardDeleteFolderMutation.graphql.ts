/**
 * @generated SignedSource<<2b6ae47f4a497fc3680df4b1b7f0373f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type AdminModelCardDeleteFolderMutation$variables = {
  vfolderId: string;
};
export type AdminModelCardDeleteFolderMutation$data = {
  readonly deleteVFolder: {
    readonly desiredState: VFolderDesiredState | null | undefined;
    readonly entityId: string;
    readonly state: VFolderState;
  };
};
export type AdminModelCardDeleteFolderMutation = {
  response: AdminModelCardDeleteFolderMutation$data;
  variables: AdminModelCardDeleteFolderMutation$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "vfolderId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminModelCardDeleteFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "deleteVFolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminModelCardDeleteFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "deleteVFolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "784d554970f2393c741fcbed926c3368",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardDeleteFolderMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardDeleteFolderMutation(\n  $vfolderId: UUID!\n) {\n  deleteVFolder(id: $vfolderId) {\n    entityId\n    state\n    desiredState\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "fa33ff5c2fb91049ba204e71ce2c571d";

export default node;
