/**
 * @generated SignedSource<<4692681defbfd9131ca58eba46651596>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type useVFolderStatePollingQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type useVFolderStatePollingQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly desiredState?: VFolderDesiredState | null | undefined;
    readonly id?: string;
    readonly state?: VFolderState;
  } | null | undefined>;
};
export type useVFolderStatePollingQuery = {
  response: useVFolderStatePollingQuery$data;
  variables: useVFolderStatePollingQuery$variables;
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
    "name": "useVFolderStatePollingQuery",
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
            "type": "VFolder",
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
    "name": "useVFolderStatePollingQuery",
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
            "type": "VFolder",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e25905e19e2d02b41e85fcfcd35bc15e",
    "id": null,
    "metadata": {},
    "name": "useVFolderStatePollingQuery",
    "operationKind": "query",
    "text": "query useVFolderStatePollingQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ... on VFolder {\n      id\n      state\n      desiredState\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ecd53a0441827cf9ef73a141f88e8414";

export default node;
