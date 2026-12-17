/**
 * @generated SignedSource<<85dc95cfc65185250b0fda7bf78f439e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAISessionTypeTokenStoriesQuery$variables = Record<PropertyKey, never>;
export type BAISessionTypeTokenStoriesQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"BAISessionTypeTokenFragment">;
  } | null | undefined;
};
export type BAISessionTypeTokenStoriesQuery = {
  response: BAISessionTypeTokenStoriesQuery$data;
  variables: BAISessionTypeTokenStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-0000-0000-000000000000"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAISessionTypeTokenStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAISessionTypeTokenFragment"
          }
        ],
        "storageKey": "session(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAISessionTypeTokenStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "sessionType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "session(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ]
  },
  "params": {
    "cacheID": "95bd41b1eac6effb6b65dbfa80d4d8da",
    "id": null,
    "metadata": {},
    "name": "BAISessionTypeTokenStoriesQuery",
    "operationKind": "query",
    "text": "query BAISessionTypeTokenStoriesQuery {\n  session(id: \"00000000-0000-0000-0000-000000000000\") {\n    ...BAISessionTypeTokenFragment\n    id\n  }\n}\n\nfragment BAISessionTypeTokenFragment on Session {\n  sessionType\n}\n"
  }
};
})();

(node as any).hash = "4f0c189f0af984a3b71882614376486d";

export default node;
