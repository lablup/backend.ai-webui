/**
 * @generated SignedSource<<2c33d26fe3a4055da461369cccdcda11>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type EduAppLauncherStateQuery$variables = {
  id: string;
};
export type EduAppLauncherStateQuery$data = {
  readonly session: Result<{
    readonly state: SessionState;
  } | null | undefined, unknown>;
};
export type EduAppLauncherStateQuery = {
  response: EduAppLauncherStateQuery$data;
  variables: EduAppLauncherStateQuery$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EduAppLauncherStateQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Session",
          "kind": "LinkedField",
          "name": "session",
          "plural": false,
          "selections": [
            (v2/*: any*/)
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EduAppLauncherStateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "2d0ea8e513719bc2d19774f6d15c2db7",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherStateQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherStateQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    state\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "828ec50206d36585da6c590eef854ea2";

export default node;
