/**
 * @generated SignedSource<<90246bafd47db73ef9aefe929a01ce58>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactDescriptionsFragment$data = {
  readonly description: string | null | undefined;
  readonly name: string;
  readonly registry: {
    readonly type: string;
    readonly url: string;
  } | null | undefined;
  readonly sourceRegistryType: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTypeTokenFragment">;
  readonly " $fragmentType": "BAIArtifactDescriptionsFragment";
};
export type BAIArtifactDescriptionsFragment$key = {
  readonly " $data"?: BAIArtifactDescriptionsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactDescriptionsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIArtifactDescriptionsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "description",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sourceRegistryType",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ArtifactRegistry",
      "kind": "LinkedField",
      "name": "registry",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "type",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "url",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAIArtifactTypeTokenFragment"
    }
  ],
  "type": "Artifact",
  "abstractKey": null
};

(node as any).hash = "3e3645f31aaddf4724b1f212dcc7b743";

export default node;
