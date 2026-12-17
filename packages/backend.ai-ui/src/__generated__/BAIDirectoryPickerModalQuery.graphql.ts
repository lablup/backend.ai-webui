/**
 * @generated SignedSource<<fd938afe6ff2f39432ee699ad454fb91>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type BAIDirectoryPickerModalQuery$variables = {
  vfolderId: string;
};
export type BAIDirectoryPickerModalQuery$data = {
  readonly myStorageVolumePermissions: ReadonlyArray<{
    readonly permissions: ReadonlyArray<StorageVolumePermission>;
    readonly storageVolumeId: string;
  }>;
  readonly vfolder: {
    readonly id: string;
    readonly name: string;
    readonly permissions: ReadonlyArray<PermissionBit>;
    readonly storageVolumeId: string | null | undefined;
  } | null | undefined;
};
export type BAIDirectoryPickerModalQuery = {
  response: BAIDirectoryPickerModalQuery$data;
  variables: BAIDirectoryPickerModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "vfolderId"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "storageVolumeId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "permissions",
  "storageKey": null
},
v3 = [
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
        "name": "name",
        "storageKey": null
      },
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "MyStorageVolumePermission",
    "kind": "LinkedField",
    "name": "myStorageVolumePermissions",
    "plural": true,
    "selections": [
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIDirectoryPickerModalQuery",
    "selections": (v3/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIDirectoryPickerModalQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "c9025226323787d44f9365d0e5bf5424",
    "id": null,
    "metadata": {},
    "name": "BAIDirectoryPickerModalQuery",
    "operationKind": "query",
    "text": "query BAIDirectoryPickerModalQuery(\n  $vfolderId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    id\n    name\n    storageVolumeId\n    permissions\n  }\n  myStorageVolumePermissions {\n    storageVolumeId\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "cb216a0c3342f6cac1e70b5abed345cf";

export default node;
