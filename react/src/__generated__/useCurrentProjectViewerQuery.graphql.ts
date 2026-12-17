/**
 * @generated SignedSource<<3160d1c08936dcc32033e39dae6a1e8e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type useCurrentProjectViewerQuery$variables = Record<PropertyKey, never>;
export type useCurrentProjectViewerQuery$data = {
  readonly myUser: {
    readonly domainId: string;
    readonly entityId: string;
    readonly id: string;
    readonly role: UserRole;
  };
};
export type useCurrentProjectViewerQuery = {
  response: useCurrentProjectViewerQuery$data;
  variables: useCurrentProjectViewerQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "ClientExtension",
    "selections": [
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
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "domainId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "role",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useCurrentProjectViewerQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useCurrentProjectViewerQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "6f074d8f7b4f5c1d4c2fadc6667caede",
    "id": null,
    "metadata": {},
    "name": "useCurrentProjectViewerQuery",
    "operationKind": "query",
    "text": null
  }
};
})();

(node as any).hash = "eb4d80b4fb223f4f21757d7a93bb73ad";

export default node;
