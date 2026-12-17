/**
 * @generated SignedSource<<49ad45e9d476cb556f812d54c00e0683>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type backendaiCurrentUserInfoQuery$variables = Record<PropertyKey, never>;
export type backendaiCurrentUserInfoQuery$data = {
  readonly myUser: {
    readonly domainId: string;
    readonly email: string;
    readonly entityId: string;
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly role: UserRole;
  };
};
export type backendaiCurrentUserInfoQuery = {
  response: backendaiCurrentUserInfoQuery$data;
  variables: backendaiCurrentUserInfoQuery$variables;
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "email",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fullName",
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
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "backendaiCurrentUserInfoQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "backendaiCurrentUserInfoQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "483d21e0fc9f7b54989ec941fef5a7a1",
    "id": null,
    "metadata": {},
    "name": "backendaiCurrentUserInfoQuery",
    "operationKind": "query",
    "text": "query backendaiCurrentUserInfoQuery {\n  myUser {\n    id\n    entityId\n    email\n    fullName\n    domainId\n    role\n  }\n}\n"
  }
};
})();

(node as any).hash = "993e41a516d7aac26022df84c17c0141";

export default node;
