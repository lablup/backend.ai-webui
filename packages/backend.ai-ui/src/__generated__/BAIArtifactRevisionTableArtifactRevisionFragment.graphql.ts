/**
 * @generated SignedSource<<1b2944765804135899fd165b6eaf79b8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactRevisionTableArtifactRevisionFragment$data = ReadonlyArray<{
  readonly id: string;
  readonly sizeBytes: number | null | undefined;
  readonly state: ArtifactRevisionState;
  readonly updatedAt: string;
  readonly version: string;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDeleteButtonFragment" | "BAIArtifactRevisionDownloadButtonFragment" | "BAIArtifactStatusBadgeFragment">;
  readonly " $fragmentType": "BAIArtifactRevisionTableArtifactRevisionFragment";
}>;
export type BAIArtifactRevisionTableArtifactRevisionFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIArtifactRevisionTableArtifactRevisionFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionTableArtifactRevisionFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIArtifactRevisionTableArtifactRevisionFragment",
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
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAIArtifactStatusBadgeFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAIArtifactRevisionDownloadButtonFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAIArtifactRevisionDeleteButtonFragment"
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "ddb8c47b3213d4978501780284b51171";

export default node;
