/**
 * @generated SignedSource<<15cccf6153178d1adda688e96733e518>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type PreemptionMode = "RESCHEDULE" | "TERMINATE" | "%future added value";
export type PreemptionOrder = "FEWEST_SESSIONS" | "NEWEST" | "OLDEST" | "SMALLEST_RESOURCES" | "%future added value";
export type PreemptionVictimScope = "DOMAIN" | "PROJECT" | "RESOURCE_GROUP" | "USER" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SchedulingPreemptionSettingsFragment$data = {
  readonly preemption: {
    readonly enabled: boolean;
    readonly minRuntimeSeconds: number;
    readonly mode: PreemptionMode;
    readonly order: PreemptionOrder;
    readonly victimScope: PreemptionVictimScope;
  };
  readonly " $fragmentType": "SchedulingPreemptionSettingsFragment";
};
export type SchedulingPreemptionSettingsFragment$key = {
  readonly " $data"?: SchedulingPreemptionSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingPreemptionSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingPreemptionSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SchedulingPreemption",
      "kind": "LinkedField",
      "name": "preemption",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "enabled",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "order",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mode",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "minRuntimeSeconds",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "victimScope",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "SchedulingProfile",
  "abstractKey": null
};

(node as any).hash = "58562bfde2bae7b7f019f85a1478e34d";

export default node;
