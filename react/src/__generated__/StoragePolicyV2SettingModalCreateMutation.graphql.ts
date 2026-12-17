/**
 * @generated SignedSource<<a4bd2f45316469268787859184eb1e0a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type CreateStoragePolicyInput = {
  maxQuotaScopeSize?: number | null | undefined;
  maxVfolderCount?: number | null | undefined;
  name: string;
  permissions?: ReadonlyArray<StorageVolumePermission> | null | undefined;
};
export type StoragePolicyV2SettingModalCreateMutation$variables = {
  input: CreateStoragePolicyInput;
};
export type StoragePolicyV2SettingModalCreateMutation$data = {
  readonly adminCreateStoragePolicy: {
    readonly id: string;
  };
};
export type StoragePolicyV2SettingModalCreateMutation = {
  response: StoragePolicyV2SettingModalCreateMutation$data;
  variables: StoragePolicyV2SettingModalCreateMutation$variables;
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
    "concreteType": "StoragePolicy",
    "kind": "LinkedField",
    "name": "adminCreateStoragePolicy",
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
    "name": "StoragePolicyV2SettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "StoragePolicyV2SettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "13c875a5a8621e98b3b1d73116f91956",
    "id": null,
    "metadata": {},
    "name": "StoragePolicyV2SettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation StoragePolicyV2SettingModalCreateMutation(\n  $input: CreateStoragePolicyInput!\n) {\n  adminCreateStoragePolicy(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2b57826185f372b59f8d0eedbdcd073d";

export default node;
