/**
 * @generated SignedSource<<f760ade6e05225b33b84eead8fd35ba2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserDesiredState = "PURGED" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type AdminUserManagementPurgingQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type AdminUserManagementPurgingQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly desiredState?: UserDesiredState | null | undefined;
    readonly id?: string;
    readonly state?: UserState;
  } | null | undefined>;
};
export type AdminUserManagementPurgingQuery = {
  response: AdminUserManagementPurgingQuery$data;
  variables: AdminUserManagementPurgingQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminUserManagementPurgingQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "type": "User",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserManagementPurgingQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "type": "User",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "06660ceff4acc420f60bba63be8f54fd",
    "id": null,
    "metadata": {},
    "name": "AdminUserManagementPurgingQuery",
    "operationKind": "query",
    "text": "query AdminUserManagementPurgingQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ... on User {\n      id\n      state\n      desiredState\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a085dfaf8d7a3c8976e26fdeaec92c5a";

export default node;
