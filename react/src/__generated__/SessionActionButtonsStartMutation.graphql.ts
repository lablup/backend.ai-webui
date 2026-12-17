/**
 * @generated SignedSource<<98009792a0cf080e2a88445153a46b83>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionActionButtonsStartMutation$variables = {
  id: string;
};
export type SessionActionButtonsStartMutation$data = {
  readonly startSession: {
    readonly desiredState: SessionDesiredState;
    readonly id: string;
    readonly state: SessionState;
  };
};
export type SessionActionButtonsStartMutation = {
  response: SessionActionButtonsStartMutation$data;
  variables: SessionActionButtonsStartMutation$variables;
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
    "name": "startSession",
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
    "name": "SessionActionButtonsStartMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionActionButtonsStartMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "27de32239646bc4f17519656d1f85739",
    "id": null,
    "metadata": {},
    "name": "SessionActionButtonsStartMutation",
    "operationKind": "mutation",
    "text": "mutation SessionActionButtonsStartMutation(\n  $id: UUID!\n) {\n  startSession(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "2a874020e596b4c2a1b5e68f7c1e96f1";

export default node;
