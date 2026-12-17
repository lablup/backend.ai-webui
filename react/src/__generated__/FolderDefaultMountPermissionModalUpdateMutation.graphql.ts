/**
 * @generated SignedSource<<380b722e5404a1dc2b8e1327aa06747b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type UpdateVFolderInput = {
  cloneable?: boolean | null | undefined;
  defaultMountPermission?: VFolderMountPermission | null | undefined;
  name?: string | null | undefined;
};
export type FolderDefaultMountPermissionModalUpdateMutation$variables = {
  input: UpdateVFolderInput;
  vfolderId: string;
};
export type FolderDefaultMountPermissionModalUpdateMutation$data = {
  readonly updateVFolder: {
    readonly defaultMountPermission: VFolderMountPermission;
    readonly id: string;
    readonly mountPermission: VFolderMountPermission;
  };
};
export type FolderDefaultMountPermissionModalUpdateMutation = {
  response: FolderDefaultMountPermissionModalUpdateMutation$data;
  variables: FolderDefaultMountPermissionModalUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "vfolderId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "updateVFolder",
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
        "name": "defaultMountPermission",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "mountPermission",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "FolderDefaultMountPermissionModalUpdateMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "FolderDefaultMountPermissionModalUpdateMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "4dd809a4abae65574ccbc89f274092d8",
    "id": null,
    "metadata": {},
    "name": "FolderDefaultMountPermissionModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation FolderDefaultMountPermissionModalUpdateMutation(\n  $vfolderId: UUID!\n  $input: UpdateVFolderInput!\n) {\n  updateVFolder(id: $vfolderId, input: $input) {\n    id\n    defaultMountPermission\n    mountPermission\n  }\n}\n"
  }
};
})();

(node as any).hash = "d356c6861bec985745ec334095251155";

export default node;
