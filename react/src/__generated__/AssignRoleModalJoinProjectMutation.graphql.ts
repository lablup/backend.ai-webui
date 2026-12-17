/**
 * @generated SignedSource<<fa1e929d7a561cf325ff4f7460408d5a>>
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
export type AssignRoleModalJoinProjectMutation$variables = {
  id: string;
  input: JoinProjectUsersInput;
};
export type AssignRoleModalJoinProjectMutation$data = {
  readonly joinProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type AssignRoleModalJoinProjectMutation = {
  response: AssignRoleModalJoinProjectMutation$data;
  variables: AssignRoleModalJoinProjectMutation$variables;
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AssignRoleModalJoinProjectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AssignRoleModalJoinProjectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "859236350d6d23d6c68070f1d47893b4",
    "id": null,
    "metadata": {},
    "name": "AssignRoleModalJoinProjectMutation",
    "operationKind": "mutation",
    "text": "mutation AssignRoleModalJoinProjectMutation(\n  $id: UUID!\n  $input: JoinProjectUsersInput!\n) {\n  joinProjectUsers(id: $id, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "e73e51824be70391ad05aac98befd6fd";

export default node;
