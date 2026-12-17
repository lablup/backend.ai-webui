/**
 * @generated SignedSource<<6f2e46bbb8b15e2f43dfb799fac53b35>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AliasedImageTagTokensFragment$data = {
  readonly labels: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly tag: string | null | undefined;
  readonly " $fragmentType": "AliasedImageTagTokensFragment";
};
export type AliasedImageTagTokensFragment$key = {
  readonly " $data"?: AliasedImageTagTokensFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AliasedImageTagTokensFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AliasedImageTagTokensFragment",
  "selections": [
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
    }
  ],
  "type": "Image",
  "abstractKey": null
};

(node as any).hash = "afc8f9178befcb69f54db2efa6fd79c7";

export default node;
