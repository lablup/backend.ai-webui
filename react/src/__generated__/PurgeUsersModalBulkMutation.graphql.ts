/**
 * @generated SignedSource<<41c4d4e8f5cd1ff2b0f4d20a07c3957d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserDesiredState = "PURGED" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type PartialBulkPurgeUserInput = {
  ids: ReadonlyArray<string>;
};
export type PurgeUsersModalBulkMutation$variables = {
  input: PartialBulkPurgeUserInput;
};
export type PurgeUsersModalBulkMutation$data = {
  readonly partialBulkPurgeUser: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly desiredState: UserDesiredState | null | undefined;
      readonly id: string;
      readonly state: UserState;
    }>;
  };
};
export type PurgeUsersModalBulkMutation = {
  response: PurgeUsersModalBulkMutation$data;
  variables: PurgeUsersModalBulkMutation$variables;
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
    "name": "partialBulkPurgeUser",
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
            "name": "state",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredState",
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
    "name": "PurgeUsersModalBulkMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PurgeUsersModalBulkMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "f3650e983d134dfb87a6ba7b60e8c520",
    "id": null,
    "metadata": {},
    "name": "PurgeUsersModalBulkMutation",
    "operationKind": "mutation",
    "text": "mutation PurgeUsersModalBulkMutation(\n  $input: PartialBulkPurgeUserInput!\n) {\n  partialBulkPurgeUser(input: $input) {\n    successes {\n      id\n      state\n      desiredState\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca932f3797fd9be5f0969edd49f708f3";

export default node;
