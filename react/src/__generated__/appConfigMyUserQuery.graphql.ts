/**
 * @generated SignedSource<<a775b99d245040b40e1d50afb7b14db1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type appConfigMyUserQuery$variables = Record<PropertyKey, never>;
export type appConfigMyUserQuery$data = {
  readonly myUser: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type appConfigMyUserQuery = {
  response: appConfigMyUserQuery$data;
  variables: appConfigMyUserQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "myUser",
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
        "name": "entityId",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "appConfigMyUserQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "appConfigMyUserQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "a373ebc48fbe0f531287e7a6546a03b5",
    "id": null,
    "metadata": {},
    "name": "appConfigMyUserQuery",
    "operationKind": "query",
    "text": "query appConfigMyUserQuery {\n  myUser {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "a6f58aa6b23be40219651ce04da56c87";

export default node;
