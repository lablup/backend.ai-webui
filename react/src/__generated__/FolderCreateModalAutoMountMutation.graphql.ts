/**
 * @generated SignedSource<<7d62df0d6231a0c484d06678459ce92c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateVFolderAutoMountInput = {
  mountDestination: string;
  mountPermission: VFolderMountPermission;
  projectId?: string | null | undefined;
  subpath?: string | null | undefined;
  userId?: string | null | undefined;
  vfolderId: string;
};
export type FolderCreateModalAutoMountMutation$variables = {
  input: CreateVFolderAutoMountInput;
};
export type FolderCreateModalAutoMountMutation$data = {
  readonly createVFolderAutoMount: {
    readonly id: string;
  };
};
export type FolderCreateModalAutoMountMutation = {
  response: FolderCreateModalAutoMountMutation$data;
  variables: FolderCreateModalAutoMountMutation$variables;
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
    "concreteType": "VFolderAutoMount",
    "kind": "LinkedField",
    "name": "createVFolderAutoMount",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "FolderCreateModalAutoMountMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FolderCreateModalAutoMountMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "046a37e18e34d8d83e7c6d02a7fda6b5",
    "id": null,
    "metadata": {},
    "name": "FolderCreateModalAutoMountMutation",
    "operationKind": "mutation",
    "text": "mutation FolderCreateModalAutoMountMutation(\n  $input: CreateVFolderAutoMountInput!\n) {\n  createVFolderAutoMount(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "5faf7f63bad51424260e90ece88b0b0d";

export default node;
