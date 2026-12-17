/**
 * @generated SignedSource<<01d2b3afed1b57bcbab5ce47488b72c2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PasswordChangeRequestAlertQuery$variables = Record<PropertyKey, never>;
export type PasswordChangeRequestAlertQuery$data = {
  readonly myUser: {
    readonly password: {
      readonly changeRequired: boolean;
    } | null | undefined;
  };
};
export type PasswordChangeRequestAlertQuery = {
  response: PasswordChangeRequestAlertQuery$data;
  variables: PasswordChangeRequestAlertQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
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
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "PasswordChangeRequestAlertQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "PasswordChangeRequestAlertQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/),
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
    "cacheID": "a93feaf7499e1900e0e678d313254a40",
    "id": null,
    "metadata": {},
    "name": "PasswordChangeRequestAlertQuery",
    "operationKind": "query",
    "text": "query PasswordChangeRequestAlertQuery {\n  myUser {\n    password {\n      changeRequired\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "55766694ddf889bcd96913c6bc1eff96";

export default node;
