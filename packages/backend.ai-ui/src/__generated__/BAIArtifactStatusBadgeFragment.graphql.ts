/**
 * @generated SignedSource<<b1bf8747caaa3940c2350a09abc9ab7a>>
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
export type BAIArtifactStatusBadgeFragment$data = {
  readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
  readonly id: string;
  readonly progress: {
    readonly downloadedBytes: number;
    readonly totalBytes: number;
  } | null | undefined;
  readonly state: ArtifactRevisionState;
  readonly " $fragmentType": "BAIArtifactStatusBadgeFragment";
};
export type BAIArtifactStatusBadgeFragment$key = {
  readonly " $data"?: BAIArtifactStatusBadgeFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIArtifactStatusBadgeFragment",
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
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ArtifactImportProgress",
      "kind": "LinkedField",
      "name": "progress",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalBytes",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "downloadedBytes",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "7a0c412d307fb4d9f97880352d44200a";

export default node;
