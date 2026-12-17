/**
 * @generated SignedSource<<2fe7b93d0020011042438c104fffdcef>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionDownloadButtonFragment$data = ReadonlyArray<{
  readonly state: ArtifactRevisionState;
  readonly " $fragmentType": "BAIArtifactRevisionDownloadButtonFragment";
}>;
export type BAIArtifactRevisionDownloadButtonFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIArtifactRevisionDownloadButtonFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDownloadButtonFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIArtifactRevisionDownloadButtonFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "51b1ba1d0cf7480cd2d9927a61ea5d2c";

export default node;
