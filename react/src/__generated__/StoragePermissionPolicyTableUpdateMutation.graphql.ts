/**
 * @generated SignedSource<<fe0b2768ce026079136da5bd7b072cca>>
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
export type StoragePermissionPolicyTableUpdateMutation$variables = {
  id: string;
  input: UpdateStoragePolicyInput;
};
export type StoragePermissionPolicyTableUpdateMutation$data = {
  readonly updateStoragePolicy: {
    readonly id: string;
    readonly permissions: ReadonlyArray<StorageVolumePermission>;
  };
};
export type StoragePermissionPolicyTableUpdateMutation = {
  response: StoragePermissionPolicyTableUpdateMutation$data;
  variables: StoragePermissionPolicyTableUpdateMutation$variables;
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
    "name": "StoragePermissionPolicyTableUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "StoragePermissionPolicyTableUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c3c954cbde5fb8d9519e748eeb28c264",
    "id": null,
    "metadata": {},
    "name": "StoragePermissionPolicyTableUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation StoragePermissionPolicyTableUpdateMutation(\n  $id: UUID!\n  $input: UpdateStoragePolicyInput!\n) {\n  updateStoragePolicy(id: $id, input: $input) {\n    id\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "1e78bb7dcaecc8fe6ef5dadfd62f3620";

export default node;
