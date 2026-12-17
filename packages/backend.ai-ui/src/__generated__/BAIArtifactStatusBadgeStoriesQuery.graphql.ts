/**
 * @generated SignedSource<<9178fdc7ff30572d1a04f0a8ec60debb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactStatusBadgeStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactStatusBadgeStoriesQuery$data = {
  readonly artifactRevision: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
  } | null | undefined;
};
export type BAIArtifactStatusBadgeStoriesQuery = {
  response: BAIArtifactStatusBadgeStoriesQuery$data;
  variables: BAIArtifactStatusBadgeStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIArtifactStatusBadgeStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "artifactRevision",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIArtifactStatusBadgeFragment"
          }
        ],
        "storageKey": "artifactRevision(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIArtifactStatusBadgeStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "artifactRevision",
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
            "concreteType": "ArtifactImportProgress",
            "kind": "LinkedField",
            "name": "progress",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "totalBytes",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "downloadedBytes",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "artifactRevision(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "d69dd1e9b21fe8cc3c4f172fc3f72ac0",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactStatusBadgeStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactStatusBadgeStoriesQuery {\n  artifactRevision(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...BAIArtifactStatusBadgeFragment\n    id\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "4c2224bd5bee43822a29ca9c191f8bda";

export default node;
