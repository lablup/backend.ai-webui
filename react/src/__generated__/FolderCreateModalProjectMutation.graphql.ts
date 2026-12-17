/**
 * @generated SignedSource<<a03a683239c37b22653ab02e2bd8ebb8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderUsageMode = "DATA" | "GENERAL" | "MODEL" | "%future added value";
export type CreateVFolderInput = {
  cloneable?: boolean | null | undefined;
  defaultMountPermission?: VFolderMountPermission | null | undefined;
  name: string;
  projectId?: string | null | undefined;
  storageVolumeId?: string | null | undefined;
  usageMode?: VFolderUsageMode | null | undefined;
};
export type FolderCreateModalProjectMutation$variables = {
  input: CreateVFolderInput;
};
export type FolderCreateModalProjectMutation$data = {
  readonly createVFolder: {
    readonly cloneable: boolean;
    readonly defaultMountPermission: VFolderMountPermission;
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly projectId: string;
    readonly state: VFolderState;
    readonly usageMode: VFolderUsageMode;
  };
};
export type FolderCreateModalProjectMutation = {
  response: FolderCreateModalProjectMutation$data;
  variables: FolderCreateModalProjectMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "createVFolder",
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
        "name": "usageMode",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "cloneable",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "projectId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultMountPermission",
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
    "name": "FolderCreateModalProjectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FolderCreateModalProjectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "3510e73e1fb84becb32e086c2f05edcd",
    "id": null,
    "metadata": {},
    "name": "FolderCreateModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation FolderCreateModalProjectMutation(\n  $input: CreateVFolderInput!\n) {\n  createVFolder(input: $input) {\n    id\n    entityId\n    name\n    state\n    usageMode\n    cloneable\n    projectId\n    defaultMountPermission\n  }\n}\n"
  }
};
})();

(node as any).hash = "3107a3ae2e3eebf5b45f96fec07d8bad";

export default node;
