/**
 * @generated SignedSource<<d4b824ba3b37e62e7005a2ebaaaff4a3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionDownloadButtonStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactRevisionDownloadButtonStoriesQuery$data = {
  readonly adminArtifactRevisions: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDownloadButtonFragment">;
    }>;
  };
};
export type BAIArtifactRevisionDownloadButtonStoriesQuery = {
  response: BAIArtifactRevisionDownloadButtonStoriesQuery$data;
  variables: BAIArtifactRevisionDownloadButtonStoriesQuery$variables;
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
    "name": "BAIArtifactRevisionDownloadButtonStoriesQuery",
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
                "name": "BAIArtifactRevisionDownloadButtonFragment"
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
    "name": "BAIArtifactRevisionDownloadButtonStoriesQuery",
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
                "name": "desiredState",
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
    "cacheID": "0320c45f11b09b41b62fdad1fc22e709",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactRevisionDownloadButtonStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactRevisionDownloadButtonStoriesQuery {\n  adminArtifactRevisions(offset: 0, limit: 10) {\n    items {\n      ...BAIArtifactRevisionDownloadButtonFragment\n      id\n    }\n  }\n}\n\nfragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n"
  }
};
})();

(node as any).hash = "5e5dd0e09b2909ef68a831225cf31954";

export default node;
