/**
 * @generated SignedSource<<828c2d7c46ff143b3a03651017d51f79>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
export type ArtifactState = "DELETED" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactTableArtifactFragment$data = ReadonlyArray<{
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly latestVersion: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly sizeBytes: number | null | undefined;
      readonly state: ArtifactRevisionState;
      readonly version: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDownloadButtonFragment" | "BAIArtifactStatusBadgeFragment">;
    }>;
  };
  readonly name: string;
  readonly registry: {
    readonly name: string;
    readonly type: string;
    readonly url: string;
  } | null | undefined;
  readonly scannedAt: string;
  readonly sourceRegistryType: string | null | undefined;
  readonly state: ArtifactState;
  readonly updatedAt: string;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTypeTokenFragment">;
  readonly " $fragmentType": "BAIArtifactTableArtifactFragment";
}>;
export type BAIArtifactTableArtifactFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIArtifactTableArtifactFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTableArtifactFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIArtifactTableArtifactFragment",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v1/*: any*/),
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
    (v2/*: any*/),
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
        (v1/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "type",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "url",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAIArtifactTypeTokenFragment"
    },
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
            (v0/*: any*/),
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
            (v2/*: any*/),
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "BAIArtifactStatusBadgeFragment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "BAIArtifactRevisionDownloadButtonFragment"
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
    }
  ],
  "type": "Artifact",
  "abstractKey": null
};
})();

(node as any).hash = "2bfce97c8223eeb43ce240c9c5d31af7";

export default node;
