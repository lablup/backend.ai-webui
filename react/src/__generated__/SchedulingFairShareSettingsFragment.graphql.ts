/**
 * @generated SignedSource<<f45d870485200b802865d5e125ee4cd6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SchedulingFairShareSettingsFragment$data = {
  readonly fairShare: {
    readonly defaultWeight: string;
    readonly halfLifeDays: number;
    readonly lookbackDays: number;
    readonly resourceWeights: ReadonlyArray<{
      readonly slotName: string;
      readonly weight: string;
    }>;
  };
  readonly " $fragmentType": "SchedulingFairShareSettingsFragment";
};
export type SchedulingFairShareSettingsFragment$key = {
  readonly " $data"?: SchedulingFairShareSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingFairShareSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingFairShareSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SchedulingFairShare",
      "kind": "LinkedField",
      "name": "fairShare",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "halfLifeDays",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "lookbackDays",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "defaultWeight",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "FairShareResourceWeight",
          "kind": "LinkedField",
          "name": "resourceWeights",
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
              "name": "weight",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "SchedulingProfile",
  "abstractKey": null
};

(node as any).hash = "68a5e1e8833ab2a1948d5432d667d2a0";

export default node;
