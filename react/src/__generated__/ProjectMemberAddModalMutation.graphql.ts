/**
 * @generated SignedSource<<648dba91f394d9d441470b90b3e78c0a>>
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
export type ProjectMemberAddModalMutation$variables = {
  id: string;
  input: JoinProjectUsersInput;
};
export type ProjectMemberAddModalMutation$data = {
  readonly joinProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type ProjectMemberAddModalMutation = {
  response: ProjectMemberAddModalMutation$data;
  variables: ProjectMemberAddModalMutation$variables;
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
    "name": "ProjectMemberAddModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectMemberAddModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1133367b51eecfeb1fec7c466cc1b75b",
    "id": null,
    "metadata": {},
    "name": "ProjectMemberAddModalMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectMemberAddModalMutation(\n  $id: UUID!\n  $input: JoinProjectUsersInput!\n) {\n  joinProjectUsers(id: $id, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "f08400d4440480347741e8386e73731b";

export default node;
