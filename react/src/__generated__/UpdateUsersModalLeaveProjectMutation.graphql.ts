/**
 * @generated SignedSource<<702261617b258b0d1cd4bdb6c217c078>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type LeaveProjectUsersInput = {
  userIds: ReadonlyArray<string>;
};
export type UpdateUsersModalLeaveProjectMutation$variables = {
  input: LeaveProjectUsersInput;
  projectId: string;
};
export type UpdateUsersModalLeaveProjectMutation$data = {
  readonly leaveProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type UpdateUsersModalLeaveProjectMutation = {
  response: UpdateUsersModalLeaveProjectMutation$data;
  variables: UpdateUsersModalLeaveProjectMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "projectId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ProjectMembershipPayload",
    "kind": "LinkedField",
    "name": "leaveProjectUsers",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "changedUserIds",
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
    "name": "UpdateUsersModalLeaveProjectMutation",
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
    "name": "UpdateUsersModalLeaveProjectMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "1f4e25a76da228517cf3c4531dae6a18",
    "id": null,
    "metadata": {},
    "name": "UpdateUsersModalLeaveProjectMutation",
    "operationKind": "mutation",
    "text": "mutation UpdateUsersModalLeaveProjectMutation(\n  $projectId: UUID!\n  $input: LeaveProjectUsersInput!\n) {\n  leaveProjectUsers(id: $projectId, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "3850b86aaa5a58dbb4006d229a349122";

export default node;
