/**
 * @generated SignedSource<<2e6e10d56dfd61a85776c90a1c0611bd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type InviteFolderSettingModalUpdateMountPolicyMutation$variables = {
  permission: VFolderMountPermission;
  userId: string;
  vfolderId: string;
};
export type InviteFolderSettingModalUpdateMountPolicyMutation$data = {
  readonly updateVFolderMountPolicy: {
    readonly permission: VFolderMountPermission;
    readonly userId: string;
  };
};
export type InviteFolderSettingModalUpdateMountPolicyMutation = {
  response: InviteFolderSettingModalUpdateMountPolicyMutation$data;
  variables: InviteFolderSettingModalUpdateMountPolicyMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "permission"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v3 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "permission",
            "variableName": "permission"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      },
      {
        "kind": "Variable",
        "name": "userId",
        "variableName": "userId"
      },
      {
        "kind": "Variable",
        "name": "vfolderId",
        "variableName": "vfolderId"
      }
    ],
    "concreteType": "VFolderMountPolicy",
    "kind": "LinkedField",
    "name": "updateVFolderMountPolicy",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "userId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "permission",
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
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "InviteFolderSettingModalUpdateMountPolicyMutation",
    "selections": (v3/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "InviteFolderSettingModalUpdateMountPolicyMutation",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "f3ad2ac219a99667a329db05a6357110",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalUpdateMountPolicyMutation",
    "operationKind": "mutation",
    "text": "mutation InviteFolderSettingModalUpdateMountPolicyMutation(\n  $vfolderId: UUID!\n  $userId: UUID!\n  $permission: VFolderMountPermission!\n) {\n  updateVFolderMountPolicy(vfolderId: $vfolderId, userId: $userId, input: {permission: $permission}) {\n    userId\n    permission\n  }\n}\n"
  }
};
})();

(node as any).hash = "8b5fce3da83a5fba26e71c609ee946af";

export default node;
