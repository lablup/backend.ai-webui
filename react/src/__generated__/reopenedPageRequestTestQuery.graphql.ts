/**
 * @generated SignedSource<<72c0c07046582d4b62c47c0b8093fbdd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type reopenedPageRequestTestQuery$variables = Record<PropertyKey, never>;
export type reopenedPageRequestTestQuery$data = {
  readonly user: {
    readonly email: string | null | undefined;
    readonly id: string | null | undefined;
  } | null | undefined;
};
export type reopenedPageRequestTestQuery = {
  response: reopenedPageRequestTestQuery$data;
  variables: reopenedPageRequestTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "user",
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
        "name": "email",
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
    "name": "reopenedPageRequestTestQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "reopenedPageRequestTestQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "7bab8dcb92e5784afd1c9590fbdcd11e",
    "id": null,
    "metadata": {},
    "name": "reopenedPageRequestTestQuery",
    "operationKind": "query",
    "text": "query reopenedPageRequestTestQuery {\n  user {\n    id\n    email\n  }\n}\n"
  }
};
})();

(node as any).hash = "84ea99a6389e8bf08589eb7e0dfed900";

export default node;
