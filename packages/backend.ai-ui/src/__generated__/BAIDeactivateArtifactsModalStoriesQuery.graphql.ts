/**
 * @generated SignedSource<<81a6ad89cc627c8e4ff2ff5d8d1c3ed1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIDeactivateArtifactsModalStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIDeactivateArtifactsModalStoriesQuery$data = {
  readonly adminArtifacts: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIDeactivateArtifactsModalArtifactsFragment">;
    }>;
  };
};
export type BAIDeactivateArtifactsModalStoriesQuery = {
  response: BAIDeactivateArtifactsModalStoriesQuery$data;
  variables: BAIDeactivateArtifactsModalStoriesQuery$variables;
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
    "name": "BAIDeactivateArtifactsModalStoriesQuery",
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
                "name": "BAIDeactivateArtifactsModalArtifactsFragment"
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
    "name": "BAIDeactivateArtifactsModalStoriesQuery",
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
    "cacheID": "4df31b3bd3acd5cbc1d758ab68b4a192",
    "id": null,
    "metadata": {},
    "name": "BAIDeactivateArtifactsModalStoriesQuery",
    "operationKind": "query",
    "text": "query BAIDeactivateArtifactsModalStoriesQuery {\n  adminArtifacts(offset: 0, limit: 10) {\n    items {\n      ...BAIDeactivateArtifactsModalArtifactsFragment\n      id\n    }\n  }\n}\n\nfragment BAIDeactivateArtifactsModalArtifactsFragment on Artifact {\n  id\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "40c132fe533eb6b038f12cd3dfefa0d9";

export default node;
