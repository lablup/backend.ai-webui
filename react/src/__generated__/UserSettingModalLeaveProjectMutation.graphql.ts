/**
 * @generated SignedSource<<bcc765a230b77338b68ab1c57436ff83>>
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
export type UserSettingModalLeaveProjectMutation$variables = {
  input: LeaveProjectUsersInput;
  projectId: string;
};
export type UserSettingModalLeaveProjectMutation$data = {
  readonly leaveProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type UserSettingModalLeaveProjectMutation = {
  response: UserSettingModalLeaveProjectMutation$data;
  variables: UserSettingModalLeaveProjectMutation$variables;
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
    "name": "UserSettingModalLeaveProjectMutation",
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
    "name": "UserSettingModalLeaveProjectMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "19f4a37ed75cca5202c7b13527c257f4",
    "id": null,
    "metadata": {},
    "name": "UserSettingModalLeaveProjectMutation",
    "operationKind": "mutation",
    "text": "mutation UserSettingModalLeaveProjectMutation(\n  $projectId: UUID!\n  $input: LeaveProjectUsersInput!\n) {\n  leaveProjectUsers(id: $projectId, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "13451d621afc0236b2240f7fd69f93fc";

export default node;
