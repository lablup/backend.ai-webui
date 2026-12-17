/**
 * @generated SignedSource<<66e851da1fa561205468a025dc351a68>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type FairShareWeightSettingModal_ResourceGroupFragment$data = {
  readonly entityId: string;
  readonly name: string;
  readonly schedulingProfile: {
    readonly scheduler: string;
  } | null | undefined;
  readonly " $fragmentType": "FairShareWeightSettingModal_ResourceGroupFragment";
};
export type FairShareWeightSettingModal_ResourceGroupFragment$key = {
  readonly " $data"?: FairShareWeightSettingModal_ResourceGroupFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ResourceGroupFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "FairShareWeightSettingModal_ResourceGroupFragment",
  "selections": [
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
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "scheduler",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};

(node as any).hash = "b26340ad0a687fb595202000d959d4d8";

export default node;
