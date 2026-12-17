/**
 * @generated SignedSource<<1dfb78ac1eaf7d5f94e5a462dae34575>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourcePresetSettingModalFragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly resourceGroupId: string | null | undefined;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly sharedMemory: number | null | undefined;
  readonly " $fragmentType": "ResourcePresetSettingModalFragment";
};
export type ResourcePresetSettingModalFragment$key = {
  readonly " $data"?: ResourcePresetSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourcePresetSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourcePresetSettingModalFragment",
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
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "resourceSlots",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "slotName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "quantity",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sharedMemory",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceGroupId",
      "storageKey": null
    }
  ],
  "type": "ResourcePreset",
  "abstractKey": null
};

(node as any).hash = "8603b8f9d230f006d9feecf9eae5f2fa";

export default node;
