/**
 * @generated SignedSource<<7fc64d70a53848b1e1d269fc041900c5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type AdminUserManagementRestoreUserMutation$variables = {
  id: string;
};
export type AdminUserManagementRestoreUserMutation$data = {
  readonly restoreUser: {
    readonly id: string;
    readonly isActive: boolean;
    readonly state: UserState;
  };
};
export type AdminUserManagementRestoreUserMutation = {
  response: AdminUserManagementRestoreUserMutation$data;
  variables: AdminUserManagementRestoreUserMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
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
      }
    ],
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "restoreUser",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "isActive",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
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
    "name": "AdminUserManagementRestoreUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserManagementRestoreUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9e8a517dd4d9b1916d5197e649a3d71c",
    "id": null,
    "metadata": {},
    "name": "AdminUserManagementRestoreUserMutation",
    "operationKind": "mutation",
    "text": "mutation AdminUserManagementRestoreUserMutation(\n  $id: UUID!\n) {\n  restoreUser(id: $id) {\n    id\n    isActive\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "a4b5bdb30c6bef7a24305c6102d8027a";

export default node;
