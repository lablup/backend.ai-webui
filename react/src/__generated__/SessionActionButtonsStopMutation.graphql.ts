/**
 * @generated SignedSource<<2d7003fc78c78d7a2a5ec2bdb7b0f74e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionActionButtonsStopMutation$variables = {
  id: string;
};
export type SessionActionButtonsStopMutation$data = {
  readonly stopSession: {
    readonly desiredState: SessionDesiredState;
    readonly id: string;
    readonly state: SessionState;
  };
};
export type SessionActionButtonsStopMutation = {
  response: SessionActionButtonsStopMutation$data;
  variables: SessionActionButtonsStopMutation$variables;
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
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "stopSession",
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
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionActionButtonsStopMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionActionButtonsStopMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "098d273e56d5438421501595bb32d59c",
    "id": null,
    "metadata": {},
    "name": "SessionActionButtonsStopMutation",
    "operationKind": "mutation",
    "text": "mutation SessionActionButtonsStopMutation(\n  $id: UUID!\n) {\n  stopSession(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca4c63f1b8f284a41cdd6672b5ecb677";

export default node;
