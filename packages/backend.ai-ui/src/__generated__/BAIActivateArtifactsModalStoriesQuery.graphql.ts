/**
 * @generated SignedSource<<92974f724f280421931001c85acc0b93>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIActivateArtifactsModalStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIActivateArtifactsModalStoriesQuery$data = {
  readonly adminArtifacts: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIActivateArtifactsModalArtifactsFragment">;
    }>;
  };
};
export type BAIActivateArtifactsModalStoriesQuery = {
  response: BAIActivateArtifactsModalStoriesQuery$data;
  variables: BAIActivateArtifactsModalStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  },
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIActivateArtifactsModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactPage",
        "kind": "LinkedField",
        "name": "adminArtifacts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Artifact",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIActivateArtifactsModalArtifactsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifacts(limit:10,offset:0)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIActivateArtifactsModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactPage",
        "kind": "LinkedField",
        "name": "adminArtifacts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Artifact",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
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
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifacts(limit:10,offset:0)"
      }
    ]
  },
  "params": {
    "cacheID": "2510f72c66870701c1d31b678fe606e0",
    "id": null,
    "metadata": {},
    "name": "BAIActivateArtifactsModalStoriesQuery",
    "operationKind": "query",
    "text": "query BAIActivateArtifactsModalStoriesQuery {\n  adminArtifacts(offset: 0, limit: 10) {\n    items {\n      ...BAIActivateArtifactsModalArtifactsFragment\n      id\n    }\n  }\n}\n\nfragment BAIActivateArtifactsModalArtifactsFragment on Artifact {\n  id\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "2b105ecfe8de0f7930d41173e7c94ba2";

export default node;
