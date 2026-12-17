/**
 * @generated SignedSource<<f4fd9c29835ab09254a911a496a983a0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIEntityLabelTokensFragment$data = {
  readonly items: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly " $fragmentType": "BAIEntityLabelTokensFragment";
};
export type BAIEntityLabelTokensFragment$key = {
  readonly " $data"?: BAIEntityLabelTokensFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelTokensFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIEntityLabelTokensFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "EntityLabel",
      "kind": "LinkedField",
      "name": "items",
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
  "type": "EntityLabelPage",
  "abstractKey": null
};

(node as any).hash = "4ba72c06741c0fc5f22dbdd6112f1e1b";

export default node;
