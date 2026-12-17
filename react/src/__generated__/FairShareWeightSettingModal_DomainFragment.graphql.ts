/**
 * @generated SignedSource<<fe5259de2e18a2db36e28ee5b1ba6f18>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type FairShareWeightSettingModal_DomainFragment$data = ReadonlyArray<{
  readonly domain: {
    readonly name: string;
  } | null | undefined;
  readonly domainId: string;
  readonly weight: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DomainResourceGroupAlertFragment">;
  readonly " $fragmentType": "FairShareWeightSettingModal_DomainFragment";
}>;
export type FairShareWeightSettingModal_DomainFragment$key = ReadonlyArray<{
  readonly " $data"?: FairShareWeightSettingModal_DomainFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_DomainFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "FairShareWeightSettingModal_DomainFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "domainId",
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
      "concreteType": "Domain",
      "kind": "LinkedField",
      "name": "domain",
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
      "name": "DomainResourceGroupAlertFragment"
    }
  ],
  "type": "DomainFairShare",
  "abstractKey": null
};

(node as any).hash = "7840883cf5ec79d51e4419946d90fc08";

export default node;
