/**
 * @generated SignedSource<<6f52cdb2867a762a14ef4feb45eae6e4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly " $fragmentType": "ScanArtifactModelsFromHuggingFaceModalRegistriesFragment";
}>;
export type ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$key = ReadonlyArray<{
  readonly " $data"?: ScanArtifactModelsFromHuggingFaceModalRegistriesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ScanArtifactModelsFromHuggingFaceModalRegistriesFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ScanArtifactModelsFromHuggingFaceModalRegistriesFragment",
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
      "name": "entityId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "ArtifactRegistry",
  "abstractKey": null
};

(node as any).hash = "f43afd6ccf0eee025ffd4419c5a6cf45";

export default node;
