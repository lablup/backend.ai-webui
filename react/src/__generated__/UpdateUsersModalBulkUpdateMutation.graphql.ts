/**
 * @generated SignedSource<<013fa2a244a1448e595fd151bd936439>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type PartialBulkUpdateUserInput = {
  items: ReadonlyArray<PartialBulkUpdateUserItemInput>;
};
export type PartialBulkUpdateUserItemInput = {
  id: string;
  input: UpdateUserInput;
};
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
export type UpdateUsersModalBulkUpdateMutation$variables = {
  input: PartialBulkUpdateUserInput;
};
export type UpdateUsersModalBulkUpdateMutation$data = {
  readonly partialBulkUpdateUser: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly container: {
        readonly mainGid: number | null | undefined;
        readonly uid: number | null | undefined;
      };
      readonly id: string;
      readonly isActive: boolean;
      readonly resourcePolicyId: string;
      readonly updatedAt: string;
    }>;
  };
};
export type UpdateUsersModalBulkUpdateMutation = {
  response: UpdateUsersModalBulkUpdateMutation$data;
  variables: UpdateUsersModalBulkUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkUserPayload",
    "kind": "LinkedField",
    "name": "partialBulkUpdateUser",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          (v1/*: any*/),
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
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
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
    "name": "UpdateUsersModalBulkUpdateMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UpdateUsersModalBulkUpdateMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "c7b1e774b41f878726ddfb9f47d0ebde",
    "id": null,
    "metadata": {},
    "name": "UpdateUsersModalBulkUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation UpdateUsersModalBulkUpdateMutation(\n  $input: PartialBulkUpdateUserInput!\n) {\n  partialBulkUpdateUser(input: $input) {\n    successes {\n      id\n      isActive\n      resourcePolicyId\n      container {\n        uid\n        mainGid\n      }\n      updatedAt\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c686f440963ba82df7679f59a4279fab";

export default node;
