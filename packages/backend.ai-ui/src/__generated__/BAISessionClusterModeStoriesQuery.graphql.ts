/**
 * @generated SignedSource<<149f936cb548546026c522e21e5c4657>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAISessionClusterModeStoriesQuery$variables = Record<PropertyKey, never>;
export type BAISessionClusterModeStoriesQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"BAISessionClusterModeFragment">;
  } | null | undefined;
};
export type BAISessionClusterModeStoriesQuery = {
  response: BAISessionClusterModeStoriesQuery$data;
  variables: BAISessionClusterModeStoriesQuery$variables;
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
    "name": "BAISessionClusterModeStoriesQuery",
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
            "name": "BAISessionClusterModeFragment"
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
    "name": "BAISessionClusterModeStoriesQuery",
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
            "name": "clusterMode",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "clusterSize",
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
    "cacheID": "6083a616a0f4aea11eebfdff0f87a19e",
    "id": null,
    "metadata": {},
    "name": "BAISessionClusterModeStoriesQuery",
    "operationKind": "query",
    "text": "query BAISessionClusterModeStoriesQuery {\n  session(id: \"00000000-0000-0000-0000-000000000000\") {\n    ...BAISessionClusterModeFragment\n    id\n  }\n}\n\nfragment BAISessionClusterModeFragment on Session {\n  clusterMode\n  clusterSize\n}\n"
  }
};
})();

(node as any).hash = "bedba668fd0fcd4b93980baba21e50f5";

export default node;
