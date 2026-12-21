/**
 * @generated SignedSource<<2d731b9897901e6d131d5b300fe1e920>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type SessionLauncherStorageStepVFolderStateQuery$variables = {
  id: string;
};
export type SessionLauncherStorageStepVFolderStateQuery$data = {
  readonly vfolder: {
    readonly state: VFolderState;
  } | null | undefined;
};
export type SessionLauncherStorageStepVFolderStateQuery = {
  response: SessionLauncherStorageStepVFolderStateQuery$data;
  variables: SessionLauncherStorageStepVFolderStateQuery$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionLauncherStorageStepVFolderStateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionLauncherStorageStepVFolderStateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    "cacheID": "9bb61f37663d7476c0696c20474b4f0e",
    "id": null,
    "metadata": {},
    "name": "SessionLauncherStorageStepVFolderStateQuery",
    "operationKind": "query",
    "text": "query SessionLauncherStorageStepVFolderStateQuery(\n  $id: UUID!\n) {\n  vfolder(id: $id) {\n    state\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c0ccfed23f65fdae342284d8309f478b";

export default node;
