/**
 * @generated SignedSource<<109f39610a08f887b6976da534cb1215>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ImportArtifactRevisionToFolderButtonFragment$data = ReadonlyArray<{
  readonly state: ArtifactRevisionState;
  readonly " $fragmentType": "ImportArtifactRevisionToFolderButtonFragment";
}>;
export type ImportArtifactRevisionToFolderButtonFragment$key = ReadonlyArray<{
  readonly " $data"?: ImportArtifactRevisionToFolderButtonFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderButtonFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ImportArtifactRevisionToFolderButtonFragment",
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

(node as any).hash = "8ba7cb9d7d21b2546e10d40916c61287";

export default node;
