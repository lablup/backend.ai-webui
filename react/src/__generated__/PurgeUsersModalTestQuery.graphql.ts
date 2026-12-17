/**
 * @generated SignedSource<<b934bf0d9e889aa810f10f1942698a6b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PurgeUsersModalTestQuery$variables = Record<PropertyKey, never>;
export type PurgeUsersModalTestQuery$data = {
  readonly adminUsers: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"PurgeUsersModalFragment">;
    }>;
  };
};
export type PurgeUsersModalTestQuery = {
  response: PurgeUsersModalTestQuery$data;
  variables: PurgeUsersModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "PurgeUsersModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "UserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "PurgeUsersModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "PurgeUsersModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "UserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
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
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "b7072efa1e1b97abf418c7ffc28356d5",
    "id": null,
    "metadata": {},
    "name": "PurgeUsersModalTestQuery",
    "operationKind": "query",
    "text": "query PurgeUsersModalTestQuery {\n  adminUsers(limit: 1) {\n    items {\n      id\n      ...PurgeUsersModalFragment\n    }\n  }\n}\n\nfragment PurgeUsersModalFragment on User {\n  id\n  entityId\n  email\n}\n"
  }
};
})();

(node as any).hash = "2379fae1aa0a8cfaed778debbb0f94ee";

export default node;
