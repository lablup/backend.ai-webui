/**
 * @generated SignedSource<<81304a6a09d5d3acafef0d681c023875>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SchedulingSessionDefaultSettingsFragment$data = {
  readonly cudaShareUnitMemory: number;
  readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
  readonly defaultIsPreemptible: boolean;
  readonly defaultPriority: number;
  readonly defaultTier: number;
  readonly " $fragmentType": "SchedulingSessionDefaultSettingsFragment";
};
export type SchedulingSessionDefaultSettingsFragment$key = {
  readonly " $data"?: SchedulingSessionDefaultSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingSessionDefaultSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingSessionDefaultSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "defaultTier",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "defaultPriority",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "defaultIsPreemptible",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "defaultAgentSelectionPolicy",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "cudaShareUnitMemory",
      "storageKey": null
    }
  ],
  "type": "SchedulingProfile",
  "abstractKey": null
};

(node as any).hash = "b767884d8a89800fcd87e8df48e2bbf7";

export default node;
