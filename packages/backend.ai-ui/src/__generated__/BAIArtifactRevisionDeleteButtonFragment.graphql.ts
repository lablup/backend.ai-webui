/**
 * @generated SignedSource<<2ded6e7113c91854b3059af0aef7c787>>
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
export type BAIArtifactRevisionDeleteButtonFragment$data = ReadonlyArray<{
  readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
  readonly state: ArtifactRevisionState;
  readonly " $fragmentType": "BAIArtifactRevisionDeleteButtonFragment";
}>;
export type BAIArtifactRevisionDeleteButtonFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIArtifactRevisionDeleteButtonFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDeleteButtonFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIArtifactRevisionDeleteButtonFragment",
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

(node as any).hash = "9d53035fa58d3db5021b42044b45fdb4";

export default node;
