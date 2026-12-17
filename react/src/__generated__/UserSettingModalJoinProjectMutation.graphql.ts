/**
 * @generated SignedSource<<10a9ade9614b9505c019f3f7bf899ad9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type JoinProjectUsersInput = {
  roleId?: string | null | undefined;
  userIds: ReadonlyArray<string>;
};
export type UserSettingModalJoinProjectMutation$variables = {
  input: JoinProjectUsersInput;
  projectId: string;
};
export type UserSettingModalJoinProjectMutation$data = {
  readonly joinProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type UserSettingModalJoinProjectMutation = {
  response: UserSettingModalJoinProjectMutation$data;
  variables: UserSettingModalJoinProjectMutation$variables;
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
    "name": "joinProjectUsers",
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
    "name": "UserSettingModalJoinProjectMutation",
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
    "name": "UserSettingModalJoinProjectMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "75168cfb8ee7f90a396fd21c02679f1d",
    "id": null,
    "metadata": {},
    "name": "UserSettingModalJoinProjectMutation",
    "operationKind": "mutation",
    "text": "mutation UserSettingModalJoinProjectMutation(\n  $projectId: UUID!\n  $input: JoinProjectUsersInput!\n) {\n  joinProjectUsers(id: $projectId, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "a6dde254409880a6317bf095641e8620";

export default node;
