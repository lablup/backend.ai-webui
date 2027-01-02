/**
 * @generated SignedSource<<cd132ca278357302e9b786e408a7acac>>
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
export type UserSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateUserInput;
};
export type UserSettingModalUpdateMutation$data = {
  readonly updateUser: {
    readonly allowedClientIps: ReadonlyArray<string> | null | undefined;
    readonly container: {
      readonly mainGid: number | null | undefined;
      readonly uid: number | null | undefined;
    };
    readonly description: string | null | undefined;
    readonly email: string;
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly isActive: boolean;
    readonly password: {
      readonly changeRequired: boolean;
    } | null | undefined;
    readonly resourcePolicyId: string;
    readonly role: UserRole;
    readonly state: UserState;
    readonly updatedAt: string;
    readonly username: string;
  };
};
export type UserSettingModalUpdateMutation = {
  response: UserSettingModalUpdateMutation$data;
  variables: UserSettingModalUpdateMutation$variables;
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
        "name": "email",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "username",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fullName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "description",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "role",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "allowedClientIps",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "UserPassword",
        "kind": "LinkedField",
        "name": "password",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "changeRequired",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "resourcePolicyId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "UserContainer",
        "kind": "LinkedField",
        "name": "container",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "uid",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "mainGid",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "UserSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UserSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "398ff909d037403231ef592ac45f2456",
    "id": null,
    "metadata": {},
    "name": "UserSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation UserSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateUserInput!\n) {\n  updateUser(id: $id, input: $input) {\n    id\n    email\n    username\n    fullName\n    description\n    role\n    isActive\n    state\n    allowedClientIps\n    password {\n      changeRequired\n    }\n    resourcePolicyId\n    container {\n      uid\n      mainGid\n    }\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "17e06fbfb9762f01e99d774c3440606b";

export default node;
