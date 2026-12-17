/**
 * @generated SignedSource<<11d57e0482688cc51036154639406491>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type PartialBulkTerminateSessionInput = {
  force?: boolean | null | undefined;
  ids: ReadonlyArray<string>;
};
export type TerminateSessionModalMutation$variables = {
  input: PartialBulkTerminateSessionInput;
};
export type TerminateSessionModalMutation$data = {
  readonly partialBulkTerminateSession: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly desiredState: SessionDesiredState;
      readonly id: string;
      readonly state: SessionState;
    }>;
  };
};
export type TerminateSessionModalMutation = {
  response: TerminateSessionModalMutation$data;
  variables: TerminateSessionModalMutation$variables;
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
    "concreteType": "PartialBulkSessionPayload",
    "kind": "LinkedField",
    "name": "partialBulkTerminateSession",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Session",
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
    "name": "TerminateSessionModalMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "TerminateSessionModalMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "922a67829041f971bfd36ad7e6a669df",
    "id": null,
    "metadata": {},
    "name": "TerminateSessionModalMutation",
    "operationKind": "mutation",
    "text": "mutation TerminateSessionModalMutation(\n  $input: PartialBulkTerminateSessionInput!\n) {\n  partialBulkTerminateSession(input: $input) {\n    successes {\n      id\n      state\n      desiredState\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c3c5779db570f228971b3fb0eb293d5c";

export default node;
