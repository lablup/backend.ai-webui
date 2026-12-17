/**
 * @generated SignedSource<<ac1067afee747e9b499f2e4b1eebb3ba>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionDeleteButtonFragment$data = ReadonlyArray<{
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
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "0f308177bb5536a7650b18f42e3ff0dd";

export default node;
