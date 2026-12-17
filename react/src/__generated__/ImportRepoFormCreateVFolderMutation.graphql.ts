/**
 * @generated SignedSource<<b9570e87381e029f2aa93faf6d9babae>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type VFolderUsageMode = "DATA" | "GENERAL" | "MODEL" | "%future added value";
export type CreateVFolderInput = {
  cloneable?: boolean | null | undefined;
  defaultMountPermission?: VFolderMountPermission | null | undefined;
  name: string;
  projectId?: string | null | undefined;
  storageVolumeId?: string | null | undefined;
  usageMode?: VFolderUsageMode | null | undefined;
};
export type ImportRepoFormCreateVFolderMutation$variables = {
  input: CreateVFolderInput;
};
export type ImportRepoFormCreateVFolderMutation$data = {
  readonly createVFolder: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  };
};
export type ImportRepoFormCreateVFolderMutation = {
  response: ImportRepoFormCreateVFolderMutation$data;
  variables: ImportRepoFormCreateVFolderMutation$variables;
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
    "name": "ImportRepoFormCreateVFolderMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ImportRepoFormCreateVFolderMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d4d81c29d695688af3d24bb0d48298dc",
    "id": null,
    "metadata": {},
    "name": "ImportRepoFormCreateVFolderMutation",
    "operationKind": "mutation",
    "text": "mutation ImportRepoFormCreateVFolderMutation(\n  $input: CreateVFolderInput!\n) {\n  createVFolder(input: $input) {\n    id\n    entityId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "a9d79279277996cc2641f665f185a939";

export default node;
