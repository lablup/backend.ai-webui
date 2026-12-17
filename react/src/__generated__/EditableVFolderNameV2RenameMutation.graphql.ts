/**
 * @generated SignedSource<<ac45c47e8bc5a74724199b3ff11314fc>>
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
export type EditableVFolderNameV2RenameMutation$variables = {
  id: string;
  input: UpdateVFolderInput;
};
export type EditableVFolderNameV2RenameMutation$data = {
  readonly updateVFolder: {
    readonly id: string;
    readonly name: string;
  };
};
export type EditableVFolderNameV2RenameMutation = {
  response: EditableVFolderNameV2RenameMutation$data;
  variables: EditableVFolderNameV2RenameMutation$variables;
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
    "name": "input"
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
        "name": "name",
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
    "name": "EditableVFolderNameV2RenameMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EditableVFolderNameV2RenameMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1ec4e3ac941cb9504893c39a643979d1",
    "id": null,
    "metadata": {},
    "name": "EditableVFolderNameV2RenameMutation",
    "operationKind": "mutation",
    "text": "mutation EditableVFolderNameV2RenameMutation(\n  $id: UUID!\n  $input: UpdateVFolderInput!\n) {\n  updateVFolder(id: $id, input: $input) {\n    id\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "d8dd45de54c25e33d8d254e7f5e1d0dd";

export default node;
