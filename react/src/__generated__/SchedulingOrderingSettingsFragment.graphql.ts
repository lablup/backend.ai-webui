/**
 * @generated SignedSource<<3cccbbf3e82e1c1b38e3f6422fc9547c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SchedulingOrderingSettingsFragment$data = {
  readonly handlerOptions: unknown;
  readonly pendingTimeoutSeconds: number;
  readonly scheduler: string;
  readonly schedulerSettings: unknown;
  readonly " $fragmentType": "SchedulingOrderingSettingsFragment";
};
export type SchedulingOrderingSettingsFragment$key = {
  readonly " $data"?: SchedulingOrderingSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingOrderingSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingOrderingSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "scheduler",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "schedulerSettings",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "pendingTimeoutSeconds",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "handlerOptions",
      "storageKey": null
    }
  ],
  "type": "SchedulingProfile",
  "abstractKey": null
};

(node as any).hash = "d16f4c56d30216250c9a53e7d3f8abf0";

export default node;
