/**
 * @generated SignedSource<<698c7f0a8e248d14b46242985520447f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type FolderCreateModalStorageVolumeQuery$variables = Record<PropertyKey, never>;
export type FolderCreateModalStorageVolumeQuery$data = {
  readonly myStorageVolumePermissions: ReadonlyArray<{
    readonly name: string;
    readonly permissions: ReadonlyArray<StorageVolumePermission>;
    readonly storageVolumeId: string;
  }>;
};
export type FolderCreateModalStorageVolumeQuery = {
  response: FolderCreateModalStorageVolumeQuery$data;
  variables: FolderCreateModalStorageVolumeQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "MyStorageVolumePermission",
    "kind": "LinkedField",
    "name": "myStorageVolumePermissions",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "storageVolumeId",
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
        "name": "permissions",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "FolderCreateModalStorageVolumeQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "FolderCreateModalStorageVolumeQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "f08c2af022d40ba90d57c3139683f552",
    "id": null,
    "metadata": {},
    "name": "FolderCreateModalStorageVolumeQuery",
    "operationKind": "query",
    "text": "query FolderCreateModalStorageVolumeQuery {\n  myStorageVolumePermissions {\n    storageVolumeId\n    name\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "f60f96bd6b9b87a1da58eb6b39bec8ba";

export default node;
