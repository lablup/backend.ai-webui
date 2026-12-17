/**
 * @generated SignedSource<<d540e1693bb6d45f7508fbf1e1568369>>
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
export type BAIArtifactRevisionDownloadButtonFragment$data = ReadonlyArray<{
  readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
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

(node as any).hash = "5a2c494f6a2597492859b8677d67b86e";

export default node;
