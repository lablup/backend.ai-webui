/**
 * @generated SignedSource<<075f085876a5b12f52e07d11708dc87c>>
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
export type ProjectMemberListLeaveMutation$variables = {
  id: string;
  input: LeaveProjectUsersInput;
};
export type ProjectMemberListLeaveMutation$data = {
  readonly leaveProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type ProjectMemberListLeaveMutation = {
  response: ProjectMemberListLeaveMutation$data;
  variables: ProjectMemberListLeaveMutation$variables;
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectMemberListLeaveMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectMemberListLeaveMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0146d92bc309daa16cc7f94126798607",
    "id": null,
    "metadata": {},
    "name": "ProjectMemberListLeaveMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectMemberListLeaveMutation(\n  $id: UUID!\n  $input: LeaveProjectUsersInput!\n) {\n  leaveProjectUsers(id: $id, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "9bfda44dede07917ab939e74d9f36b59";

export default node;
