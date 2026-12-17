/**
 * @generated SignedSource<<86942e1d37e9e7a9e46a857cec6d6836>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionDeleteButtonStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactRevisionDeleteButtonStoriesQuery$data = {
  readonly adminArtifactRevisions: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDeleteButtonFragment">;
    }>;
  };
};
export type BAIArtifactRevisionDeleteButtonStoriesQuery = {
  response: BAIArtifactRevisionDeleteButtonStoriesQuery$data;
  variables: BAIArtifactRevisionDeleteButtonStoriesQuery$variables;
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
    "name": "BAIArtifactRevisionDeleteButtonStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRevisionPage",
        "kind": "LinkedField",
        "name": "adminArtifactRevisions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRevision",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIArtifactRevisionDeleteButtonFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifactRevisions(limit:10,offset:0)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIArtifactRevisionDeleteButtonStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRevisionPage",
        "kind": "LinkedField",
        "name": "adminArtifactRevisions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRevision",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "state",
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
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifactRevisions(limit:10,offset:0)"
      }
    ]
  },
  "params": {
    "cacheID": "32ebd4932c6702a5bbf1e809b792e939",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactRevisionDeleteButtonStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactRevisionDeleteButtonStoriesQuery {\n  adminArtifactRevisions(offset: 0, limit: 10) {\n    items {\n      ...BAIArtifactRevisionDeleteButtonFragment\n      id\n    }\n  }\n}\n\nfragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {\n  state\n}\n"
  }
};
})();

(node as any).hash = "f49dbbc7d4d06f936d241e972c261998";

export default node;
