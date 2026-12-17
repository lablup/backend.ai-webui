/**
 * @generated SignedSource<<9598687e85747b74ef0bdffd46edbec0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type InviteFolderSettingModalPurgeMountPolicyMutation$variables = {
  userId: string;
  vfolderId: string;
};
export type InviteFolderSettingModalPurgeMountPolicyMutation$data = {
  readonly purgeVFolderMountPolicy: {
    readonly userId: string;
    readonly vfolderId: string;
  };
};
export type InviteFolderSettingModalPurgeMountPolicyMutation = {
  response: InviteFolderSettingModalPurgeMountPolicyMutation$data;
  variables: InviteFolderSettingModalPurgeMountPolicyMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v2 = [
  {
    "alias": null,
    "args": [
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
    "name": "purgeVFolderMountPolicy",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "vfolderId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "userId",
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
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "InviteFolderSettingModalPurgeMountPolicyMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "InviteFolderSettingModalPurgeMountPolicyMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "a352cad62e2fb4f49d301ce50465a336",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalPurgeMountPolicyMutation",
    "operationKind": "mutation",
    "text": "mutation InviteFolderSettingModalPurgeMountPolicyMutation(\n  $vfolderId: UUID!\n  $userId: UUID!\n) {\n  purgeVFolderMountPolicy(vfolderId: $vfolderId, userId: $userId) {\n    vfolderId\n    userId\n  }\n}\n"
  }
};
})();

(node as any).hash = "1597ed7bba2a8c44bcd2c20cc09dbfe8";

export default node;
