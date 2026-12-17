/**
 * @generated SignedSource<<5941d6386a83e9c7b8e9a06cc93a8289>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactTableStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactTableStoriesQuery$data = {
  readonly adminArtifacts: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTableArtifactFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type BAIArtifactTableStoriesQuery = {
  response: BAIArtifactTableStoriesQuery$data;
  variables: BAIArtifactTableStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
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
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIArtifactTableStoriesQuery",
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
                "name": "BAIArtifactTableArtifactFragment"
              }
            ],
            "storageKey": null
          },
          (v1/*: any*/)
        ],
        "storageKey": "adminArtifacts(limit:100,offset:0)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIArtifactTableStoriesQuery",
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
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "description",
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
                "name": "scannedAt",
                "storageKey": null
              },
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sourceRegistryType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRegistry",
                "kind": "LinkedField",
                "name": "registry",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "url",
                    "storageKey": null
                  },
                  (v2/*: any*/)
                ],
                "storageKey": null
              },
              (v5/*: any*/),
              {
                "alias": "latestVersion",
                "args": [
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
                      (v2/*: any*/),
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
                      (v4/*: any*/),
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
                "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
              }
            ],
            "storageKey": null
          },
          (v1/*: any*/)
        ],
        "storageKey": "adminArtifacts(limit:100,offset:0)"
      }
    ]
  },
  "params": {
    "cacheID": "498695b2cd95d01b76d25e949d661371",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactTableStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactTableStoriesQuery {\n  adminArtifacts(limit: 100, offset: 0) {\n    items {\n      ...BAIArtifactTableArtifactFragment\n      id\n    }\n    totalCount\n  }\n}\n\nfragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n\nfragment BAIArtifactTableArtifactFragment on Artifact {\n  id\n  entityId\n  name\n  description\n  updatedAt\n  scannedAt\n  state\n  sourceRegistryType\n  registry {\n    name\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n  latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {\n    items {\n      id\n      version\n      sizeBytes\n      state\n      desiredState\n      ...BAIArtifactStatusBadgeFragment\n      ...BAIArtifactRevisionDownloadButtonFragment\n    }\n  }\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n"
  }
};
})();

(node as any).hash = "1d5953406f41b1c7c8a3d2ffa2b494d4";

export default node;
