/**
 * @generated SignedSource<<3fd5ad5cc62fc2a2bfee43622e21ef81>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type UpdateUserInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  containerMainGid?: number | null | undefined;
  containerUid?: number | null | undefined;
  description?: string | null | undefined;
  domainId?: string | null | undefined;
  email?: string | null | undefined;
  emailOwnershipVerified?: boolean | null | undefined;
  emailVerified?: boolean | null | undefined;
  fullName?: string | null | undefined;
  integrationName?: string | null | undefined;
  isActive?: boolean | null | undefined;
  needPasswordChange?: boolean | null | undefined;
  password?: string | null | undefined;
  resourcePolicyId?: string | null | undefined;
  role?: UserRole | null | undefined;
  sessionProfileId?: string | null | undefined;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
  username?: string | null | undefined;
};
export type AdminUserManagementUpdateUserMutation$variables = {
  id: string;
  input: UpdateUserInput;
};
export type AdminUserManagementUpdateUserMutation$data = {
  readonly updateUser: {
    readonly id: string;
    readonly isActive: boolean;
    readonly state: UserState;
  };
};
export type AdminUserManagementUpdateUserMutation = {
  response: AdminUserManagementUpdateUserMutation$data;
  variables: AdminUserManagementUpdateUserMutation$variables;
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
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "updateUser",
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
    "name": "AdminUserManagementUpdateUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserManagementUpdateUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "43536034410e9d0c5b2218f543418865",
    "id": null,
    "metadata": {},
    "name": "AdminUserManagementUpdateUserMutation",
    "operationKind": "mutation",
    "text": "mutation AdminUserManagementUpdateUserMutation(\n  $id: UUID!\n  $input: UpdateUserInput!\n) {\n  updateUser(id: $id, input: $input) {\n    id\n    isActive\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "8a08c8b064ae5ac13e1effcc1d30549a";

export default node;
