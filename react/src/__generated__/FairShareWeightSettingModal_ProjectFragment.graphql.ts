/**
 * @generated SignedSource<<3c524267c16c313798a9a9bc824c746f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type FairShareWeightSettingModal_ProjectFragment$data = ReadonlyArray<{
  readonly project: {
    readonly name: string;
  } | null | undefined;
  readonly projectId: string;
  readonly weight: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectResourceGroupAlertFragment">;
  readonly " $fragmentType": "FairShareWeightSettingModal_ProjectFragment";
}>;
export type FairShareWeightSettingModal_ProjectFragment$key = ReadonlyArray<{
  readonly " $data"?: FairShareWeightSettingModal_ProjectFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ProjectFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "FairShareWeightSettingModal_ProjectFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "projectId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "weight",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ProjectResourceGroupAlertFragment"
    }
  ],
  "type": "ProjectFairShare",
  "abstractKey": null
};

(node as any).hash = "ed3cc25e020f52350a8974d9be531b21";

export default node;
