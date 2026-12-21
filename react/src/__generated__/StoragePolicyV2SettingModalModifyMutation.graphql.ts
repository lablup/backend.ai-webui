/**
 * @generated SignedSource<<3e74c342931fd0d9a1e93cbb3d725aa9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type UpdateStoragePolicyInput = {
  isProjectDefault?: boolean | null | undefined;
  isUserDefault?: boolean | null | undefined;
  maxQuotaScopeSize?: number | null | undefined;
  maxVfolderCount?: number | null | undefined;
  permissions?: ReadonlyArray<StorageVolumePermission> | null | undefined;
};
export type StoragePolicyV2SettingModalModifyMutation$variables = {
  id: string;
  input: UpdateStoragePolicyInput;
};
export type StoragePolicyV2SettingModalModifyMutation$data = {
  readonly updateStoragePolicy: {
    readonly createdAt: string;
    readonly id: string;
    readonly maxQuotaScopeSize: number | null | undefined;
    readonly maxVfolderCount: number | null | undefined;
    readonly name: string;
    readonly permissions: ReadonlyArray<StorageVolumePermission>;
  };
};
export type StoragePolicyV2SettingModalModifyMutation = {
  response: StoragePolicyV2SettingModalModifyMutation$data;
  variables: StoragePolicyV2SettingModalModifyMutation$variables;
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
    "concreteType": "StoragePolicy",
    "kind": "LinkedField",
    "name": "updateStoragePolicy",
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
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxVfolderCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxQuotaScopeSize",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "StoragePolicyV2SettingModalModifyMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "StoragePolicyV2SettingModalModifyMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2c302b74c7634fed684df9547123ae6e",
    "id": null,
    "metadata": {},
    "name": "StoragePolicyV2SettingModalModifyMutation",
    "operationKind": "mutation",
    "text": "mutation StoragePolicyV2SettingModalModifyMutation(\n  $id: UUID!\n  $input: UpdateStoragePolicyInput!\n) {\n  updateStoragePolicy(id: $id, input: $input) {\n    id\n    name\n    createdAt\n    maxVfolderCount\n    maxQuotaScopeSize\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "44000316f7766bd85bc8081d33ce2b66";

export default node;
