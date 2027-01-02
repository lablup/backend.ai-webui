/**
 * @generated SignedSource<<cbd6f5c1103a5f82b8d8e39cf62192ec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type CreateUserInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  containerMainGid?: number | null | undefined;
  containerUid?: number | null | undefined;
  description?: string | null | undefined;
  domainId: string;
  email: string;
  emailOwnershipVerified?: boolean | null | undefined;
  emailVerified?: boolean | null | undefined;
  fullName?: string | null | undefined;
  integrationName?: string | null | undefined;
  isActive?: boolean | null | undefined;
  needPasswordChange?: boolean | null | undefined;
  password?: string | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  resourcePolicyId?: string | null | undefined;
  role?: UserRole | null | undefined;
  sessionProfileId?: string | null | undefined;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
  username: string;
};
export type UserSettingModalCreateMutation$variables = {
  input: CreateUserInput;
};
export type UserSettingModalCreateMutation$data = {
  readonly createUser: {
    readonly allowedClientIps: ReadonlyArray<string> | null | undefined;
    readonly container: {
      readonly mainGid: number | null | undefined;
      readonly uid: number | null | undefined;
    };
    readonly createdAt: string;
    readonly description: string | null | undefined;
    readonly email: string;
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly isActive: boolean;
    readonly resourcePolicyId: string;
    readonly role: UserRole;
    readonly state: UserState;
    readonly username: string;
  };
};
export type UserSettingModalCreateMutation = {
  response: UserSettingModalCreateMutation$data;
  variables: UserSettingModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "createUser",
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
        "name": "createdAt",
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
    "name": "UserSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UserSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "5b636a1825f5e29528c4a3612cb07ace",
    "id": null,
    "metadata": {},
    "name": "UserSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation UserSettingModalCreateMutation(\n  $input: CreateUserInput!\n) {\n  createUser(input: $input) {\n    id\n    email\n    username\n    fullName\n    description\n    role\n    isActive\n    state\n    allowedClientIps\n    resourcePolicyId\n    container {\n      uid\n      mainGid\n    }\n    createdAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "a4f3d13ce4abfa6f03767b7f80a84b80";

export default node;
