/**
 * @generated SignedSource<<2e9662f4aec1a9dc09c0d7af085bc8d2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIPullingArtifactRevisionAlertFragment$data = {
  readonly fieldId: string;
  readonly id: string;
  readonly progress: {
    readonly downloadedBytes: number;
    readonly totalBytes: number;
  } | null | undefined;
  readonly version: string;
  readonly " $fragmentType": "BAIPullingArtifactRevisionAlertFragment";
};
export type BAIPullingArtifactRevisionAlertFragment$key = {
  readonly " $data"?: BAIPullingArtifactRevisionAlertFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIPullingArtifactRevisionAlertFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIPullingArtifactRevisionAlertFragment",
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

(node as any).hash = "017a438b0e82741464fcd0cabced3b94";

export default node;
