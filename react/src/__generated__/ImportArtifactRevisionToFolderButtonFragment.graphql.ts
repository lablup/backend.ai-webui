/**
 * @generated SignedSource<<3f2db9ef22d6df41b4b8590296d8288f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionDesiredState = "AVAILABLE" | "SCANNED" | "%future added value";
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ImportArtifactRevisionToFolderButtonFragment$data = ReadonlyArray<{
  readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "ea5c49512661bfc4c7f09c04abf8b0f4";

export default node;
