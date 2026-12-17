/**
 * @generated SignedSource<<2a322d9229c6f506278e2fcf2a4a3041>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type useMyStorageVolumePermissionsQuery$variables = Record<PropertyKey, never>;
export type useMyStorageVolumePermissionsQuery$data = {
  readonly myStorageVolumePermissions: ReadonlyArray<{
    readonly permissions: ReadonlyArray<StorageVolumePermission>;
    readonly storageVolumeId: string;
  }>;
};
export type useMyStorageVolumePermissionsQuery = {
  response: useMyStorageVolumePermissionsQuery$data;
  variables: useMyStorageVolumePermissionsQuery$variables;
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
    "name": "useMyStorageVolumePermissionsQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useMyStorageVolumePermissionsQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "28a309399d9f111a3ce99baa1e3082be",
    "id": null,
    "metadata": {},
    "name": "useMyStorageVolumePermissionsQuery",
    "operationKind": "query",
    "text": "query useMyStorageVolumePermissionsQuery {\n  myStorageVolumePermissions {\n    storageVolumeId\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "01c619ea82cf68224f7b0e65abb8b85e";

export default node;
