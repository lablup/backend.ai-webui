/**
 * @generated SignedSource<<e0297e93a9401626bffa53c66b635ab0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type AdminUserManagementDeleteUserMutation$variables = {
  id: string;
};
export type AdminUserManagementDeleteUserMutation$data = {
  readonly deleteUser: {
    readonly id: string;
    readonly isActive: boolean;
    readonly state: UserState;
  };
};
export type AdminUserManagementDeleteUserMutation = {
  response: AdminUserManagementDeleteUserMutation$data;
  variables: AdminUserManagementDeleteUserMutation$variables;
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
    "name": "deleteUser",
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
    "name": "AdminUserManagementDeleteUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserManagementDeleteUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "8241801b9c3ded1320745ccd9787a54d",
    "id": null,
    "metadata": {},
    "name": "AdminUserManagementDeleteUserMutation",
    "operationKind": "mutation",
    "text": "mutation AdminUserManagementDeleteUserMutation(\n  $id: UUID!\n) {\n  deleteUser(id: $id) {\n    id\n    isActive\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "357b524bce57b5db78fa3d511b180b61";

export default node;
