/**
 * @generated SignedSource<<344741dad359a7df2c3accdec79c66ec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SchedulingPlacementSettingsFragment$data = {
  readonly agentSelector: string;
  readonly allowFractionalResourceFragmentation: boolean;
  readonly " $fragmentType": "SchedulingPlacementSettingsFragment";
};
export type SchedulingPlacementSettingsFragment$key = {
  readonly " $data"?: SchedulingPlacementSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingPlacementSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingPlacementSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "agentSelector",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowFractionalResourceFragmentation",
      "storageKey": null
    }
  ],
  "type": "SchedulingProfile",
  "abstractKey": null
};

(node as any).hash = "c1f1775bcb3ce076a99854d84bd5c768";

export default node;
