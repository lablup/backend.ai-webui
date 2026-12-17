/**
 * @generated SignedSource<<5b03a0dad8370e9510e4d249eebb832a>>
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
export type UpdateUsersModalJoinProjectMutation$variables = {
  input: JoinProjectUsersInput;
  projectId: string;
};
export type UpdateUsersModalJoinProjectMutation$data = {
  readonly joinProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type UpdateUsersModalJoinProjectMutation = {
  response: UpdateUsersModalJoinProjectMutation$data;
  variables: UpdateUsersModalJoinProjectMutation$variables;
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
    "name": "UpdateUsersModalJoinProjectMutation",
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
    "name": "UpdateUsersModalJoinProjectMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "a567bd6cb9c900d4f69dab1cb1cacfa0",
    "id": null,
    "metadata": {},
    "name": "UpdateUsersModalJoinProjectMutation",
    "operationKind": "mutation",
    "text": "mutation UpdateUsersModalJoinProjectMutation(\n  $projectId: UUID!\n  $input: JoinProjectUsersInput!\n) {\n  joinProjectUsers(id: $projectId, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "8fd4d5b558314c5be231370ba619e34a";

export default node;
