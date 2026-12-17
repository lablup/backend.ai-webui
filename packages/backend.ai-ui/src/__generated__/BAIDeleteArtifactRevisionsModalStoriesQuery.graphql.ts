/**
 * @generated SignedSource<<07c44b8a2e9c76df3bcfaecb589b15a1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIDeleteArtifactRevisionsModalStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIDeleteArtifactRevisionsModalStoriesQuery$data = {
  readonly adminArtifactRevisions: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIDeleteArtifactRevisionsModalArtifactRevisionFragment">;
    }>;
  };
  readonly adminArtifacts: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIDeleteArtifactRevisionsModalArtifactFragment">;
    }>;
  };
};
export type BAIDeleteArtifactRevisionsModalStoriesQuery = {
  response: BAIDeleteArtifactRevisionsModalStoriesQuery$data;
  variables: BAIDeleteArtifactRevisionsModalStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "kind": "Literal",
  "name": "offset",
  "value": 0
},
v1 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  (v0/*: any*/)
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  },
  (v0/*: any*/)
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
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
    "name": "BAIDeleteArtifactRevisionsModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
                "name": "BAIDeleteArtifactRevisionsModalArtifactFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifacts(limit:1,offset:0)"
      },
      {
        "alias": null,
        "args": (v2/*: any*/),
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
                "name": "BAIDeleteArtifactRevisionsModalArtifactRevisionFragment"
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
    "name": "BAIDeleteArtifactRevisionsModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              },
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
                  (v4/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "url",
                    "storageKey": null
                  },
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifacts(limit:1,offset:0)"
      },
      {
        "alias": null,
        "args": (v2/*: any*/),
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
              (v3/*: any*/),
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
                "name": "desiredState",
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
    "cacheID": "753a4338edd71ba38c79aec3c5f8e910",
    "id": null,
    "metadata": {},
    "name": "BAIDeleteArtifactRevisionsModalStoriesQuery",
    "operationKind": "query",
    "text": "query BAIDeleteArtifactRevisionsModalStoriesQuery {\n  adminArtifacts(offset: 0, limit: 1) {\n    items {\n      ...BAIDeleteArtifactRevisionsModalArtifactFragment\n      id\n    }\n  }\n  adminArtifactRevisions(offset: 0, limit: 10) {\n    items {\n      ...BAIDeleteArtifactRevisionsModalArtifactRevisionFragment\n      id\n    }\n  }\n}\n\nfragment BAIArtifactDescriptionsFragment on Artifact {\n  name\n  description\n  sourceRegistryType\n  registry {\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n\nfragment BAIDeleteArtifactRevisionsModalArtifactFragment on Artifact {\n  id\n  ...BAIArtifactDescriptionsFragment\n}\n\nfragment BAIDeleteArtifactRevisionsModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  sizeBytes\n  state\n  desiredState\n}\n"
  }
};
})();

(node as any).hash = "045e08a9fda9dde351392520aed5bb93";

export default node;
