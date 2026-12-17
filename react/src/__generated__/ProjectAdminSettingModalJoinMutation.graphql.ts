/**
 * @generated SignedSource<<4d9c2e9511bb1c76526a2bf3327712f7>>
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
export type ProjectAdminSettingModalJoinMutation$variables = {
  id: string;
  input: JoinProjectUsersInput;
};
export type ProjectAdminSettingModalJoinMutation$data = {
  readonly joinProjectUsers: {
    readonly changedUserIds: ReadonlyArray<string>;
  };
};
export type ProjectAdminSettingModalJoinMutation = {
  response: ProjectAdminSettingModalJoinMutation$data;
  variables: ProjectAdminSettingModalJoinMutation$variables;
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
    "name": "ProjectAdminSettingModalJoinMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminSettingModalJoinMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c17fad77d3087d66017750ef6d58f37d",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminSettingModalJoinMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectAdminSettingModalJoinMutation(\n  $id: UUID!\n  $input: JoinProjectUsersInput!\n) {\n  joinProjectUsers(id: $id, input: $input) {\n    changedUserIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "bdcd199b665f14b4643d99e1b176ce70";

export default node;
