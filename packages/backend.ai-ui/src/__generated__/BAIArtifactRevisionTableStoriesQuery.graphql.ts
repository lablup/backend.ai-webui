/**
 * @generated SignedSource<<711a080f134e3e1a3d8c18ad5ac1d00a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionTableStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactRevisionTableStoriesQuery$data = {
  readonly artifact: {
    readonly latestVersion: {
      readonly items: ReadonlyArray<{
        readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionTableLatestRevisionFragment">;
      }>;
    };
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionTableArtifactRevisionFragment">;
      }>;
    };
  } | null | undefined;
};
export type BAIArtifactRevisionTableStoriesQuery = {
  response: BAIArtifactRevisionTableStoriesQuery$data;
  variables: BAIArtifactRevisionTableStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "version": "DESC"
      },
      {
        "updatedAt": "DESC"
      }
    ]
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIArtifactRevisionTableStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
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
                    "name": "BAIArtifactRevisionTableArtifactRevisionFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:100,offset:0)"
          },
          {
            "alias": "latestVersion",
            "args": (v2/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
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
                    "name": "BAIArtifactRevisionTableLatestRevisionFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          }
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIArtifactRevisionTableStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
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
                  (v3/*: any*/),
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
                    "kind": "ScalarField",
                    "name": "sizeBytes",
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
                    "name": "updatedAt",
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
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:100,offset:0)"
          },
          {
            "alias": "latestVersion",
            "args": (v2/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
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
                  (v3/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          },
          (v3/*: any*/)
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "bd58156a0a95a52e0b81e7b2f37a3f90",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactRevisionTableStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactRevisionTableStoriesQuery {\n  artifact(id: \"00000000-0000-4000-8000-000000000001\") {\n    revisions(limit: 100, offset: 0) {\n      items {\n        ...BAIArtifactRevisionTableArtifactRevisionFragment\n        id\n      }\n    }\n    latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {\n      items {\n        ...BAIArtifactRevisionTableLatestRevisionFragment\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactRevisionTableArtifactRevisionFragment on ArtifactRevision {\n  id\n  version\n  sizeBytes\n  state\n  updatedAt\n  ...BAIArtifactStatusBadgeFragment\n  ...BAIArtifactRevisionDownloadButtonFragment\n  ...BAIArtifactRevisionDeleteButtonFragment\n}\n\nfragment BAIArtifactRevisionTableLatestRevisionFragment on ArtifactRevision {\n  id\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "73aeb9f8144aa9593dfa0b9c7ae66b8d";

export default node;
