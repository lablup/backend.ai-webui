/**
 * @generated SignedSource<<63c2f7eb3f6332e165aade94840e0b13>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIImportArtifactModalArtifactRevisionFragment$data = ReadonlyArray<{
  readonly fieldId: string;
  readonly id: string;
  readonly sizeBytes: number | null | undefined;
  readonly state: ArtifactRevisionState;
  readonly version: string;
  readonly " $fragmentType": "BAIImportArtifactModalArtifactRevisionFragment";
}>;
export type BAIImportArtifactModalArtifactRevisionFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIImportArtifactModalArtifactRevisionFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIImportArtifactModalArtifactRevisionFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIImportArtifactModalArtifactRevisionFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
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
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "9dd4190df033c7dbf31cceda509f9f6d";

export default node;
