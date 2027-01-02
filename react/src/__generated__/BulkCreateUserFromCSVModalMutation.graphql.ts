/**
 * @generated SignedSource<<4150849f9f0106b303d0a18690178633>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type PartialBulkCreateUserInput = {
  items: ReadonlyArray<CreateUserInput>;
};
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
export type BulkCreateUserFromCSVModalMutation$variables = {
  input: PartialBulkCreateUserInput;
};
export type BulkCreateUserFromCSVModalMutation$data = {
  readonly partialBulkCreateUser: {
    readonly failed: ReadonlyArray<{
      readonly index: number;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly email: string;
      readonly id: string;
    }>;
  };
};
export type BulkCreateUserFromCSVModalMutation = {
  response: BulkCreateUserFromCSVModalMutation$data;
  variables: BulkCreateUserFromCSVModalMutation$variables;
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
    "concreteType": "PartialBulkCreateUserPayload",
    "kind": "LinkedField",
    "name": "partialBulkCreateUser",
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
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkCreateFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "index",
            "storageKey": null
          },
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
    "name": "BulkCreateUserFromCSVModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BulkCreateUserFromCSVModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f0f3ff7e073a093aa54343fa4b2be7e7",
    "id": null,
    "metadata": {},
    "name": "BulkCreateUserFromCSVModalMutation",
    "operationKind": "mutation",
    "text": "mutation BulkCreateUserFromCSVModalMutation(\n  $input: PartialBulkCreateUserInput!\n) {\n  partialBulkCreateUser(input: $input) {\n    successes {\n      id\n      email\n    }\n    failed {\n      index\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fe44c4088445bcf616c3f130eba1aea5";

export default node;
