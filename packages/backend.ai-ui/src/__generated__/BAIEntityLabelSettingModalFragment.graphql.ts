/**
 * @generated SignedSource<<ba83e71cc22409b7c155bb6ccba4cb41>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIEntityLabelSettingModalFragment$data = {
  readonly items: ReadonlyArray<{
    readonly fieldId: string;
    readonly key: string;
    readonly value: string;
  }>;
  readonly " $fragmentType": "BAIEntityLabelSettingModalFragment";
};
export type BAIEntityLabelSettingModalFragment$key = {
  readonly " $data"?: BAIEntityLabelSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIEntityLabelSettingModalFragment",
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
          "name": "fieldId",
          "storageKey": null
        },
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

(node as any).hash = "510fde28b0b7912ba31f0bc80f313f9e";

export default node;
