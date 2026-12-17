/**
 * @generated SignedSource<<14b050bc8326c54a05d30275143acd01>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type CustomizedImageListRowFragment$data = ReadonlyArray<{
  readonly architecture: string;
  readonly configDigest: string;
  readonly entityId: string;
  readonly id: string;
  readonly image: string;
  readonly labels: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly name: string;
  readonly project: string | null | undefined;
  readonly registryHost: string;
  readonly tag: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"AliasedImageTagTokensFragment">;
  readonly " $fragmentType": "CustomizedImageListRowFragment";
}>;
export type CustomizedImageListRowFragment$key = ReadonlyArray<{
  readonly " $data"?: CustomizedImageListRowFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"CustomizedImageListRowFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "CustomizedImageListRowFragment",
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "registryHost",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "project",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "image",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tag",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "architecture",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "configDigest",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageLabel",
      "kind": "LinkedField",
      "name": "labels",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "key",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "value",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AliasedImageTagTokensFragment"
    }
  ],
  "type": "Image",
  "abstractKey": null
};

(node as any).hash = "cd9169ab61b48b35f5f2199d852453b9";

export default node;
