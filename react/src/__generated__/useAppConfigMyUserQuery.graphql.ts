/**
 * @generated SignedSource<<bd5fe533a3fa345c05b7658f9ee35956>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useAppConfigMyUserQuery$variables = Record<PropertyKey, never>;
export type useAppConfigMyUserQuery$data = {
  readonly myUser: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type useAppConfigMyUserQuery = {
  response: useAppConfigMyUserQuery$data;
  variables: useAppConfigMyUserQuery$variables;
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
    "name": "useAppConfigMyUserQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useAppConfigMyUserQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "af5bb162188e4078a9986db2b54a4bfd",
    "id": null,
    "metadata": {},
    "name": "useAppConfigMyUserQuery",
    "operationKind": "query",
    "text": "query useAppConfigMyUserQuery {\n  myUser {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "223cd6495031b510be5c1f2f8f0248e5";

export default node;
