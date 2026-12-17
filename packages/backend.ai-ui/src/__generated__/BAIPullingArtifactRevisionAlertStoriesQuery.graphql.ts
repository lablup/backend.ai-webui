/**
 * @generated SignedSource<<34d9d8e699ae3bbad3d9f1247619609a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIPullingArtifactRevisionAlertStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIPullingArtifactRevisionAlertStoriesQuery$data = {
  readonly artifactRevision: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIPullingArtifactRevisionAlertFragment">;
  } | null | undefined;
};
export type BAIPullingArtifactRevisionAlertStoriesQuery = {
  response: BAIPullingArtifactRevisionAlertStoriesQuery$data;
  variables: BAIPullingArtifactRevisionAlertStoriesQuery$variables;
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
    "name": "BAIPullingArtifactRevisionAlertStoriesQuery",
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
            "name": "BAIPullingArtifactRevisionAlertFragment"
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
    "name": "BAIPullingArtifactRevisionAlertStoriesQuery",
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
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "version",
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
    "cacheID": "53cd2cf1e3136820855c90e1497b6829",
    "id": null,
    "metadata": {},
    "name": "BAIPullingArtifactRevisionAlertStoriesQuery",
    "operationKind": "query",
    "text": "query BAIPullingArtifactRevisionAlertStoriesQuery {\n  artifactRevision(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...BAIPullingArtifactRevisionAlertFragment\n    id\n  }\n}\n\nfragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "84f969f0edfe1820e363f59d51efcecf";

export default node;
