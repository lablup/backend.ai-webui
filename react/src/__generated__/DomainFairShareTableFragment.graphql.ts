/**
 * @generated SignedSource<<10f5abfcdda3b9d74d2132b73c1ffcfb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DomainState = "DELETED" | "PURGING" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DomainFairShareTableFragment$data = ReadonlyArray<{
  readonly calculationSnapshot: {
    readonly averageDailyDecayedUsage: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly fairShareFactor: string;
  };
  readonly createdAt: string | null | undefined;
  readonly domain: {
    readonly name: string;
    readonly state: DomainState;
  } | null | undefined;
  readonly domainId: string;
  readonly effectiveWeight: string;
  readonly id: string;
  readonly updatedAt: string | null | undefined;
  readonly weight: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DomainResourceGroupWarningIconFragment" | "FairShareWeightSettingModal_DomainFragment" | "UsageBucketModal_DomainFragment">;
  readonly " $fragmentType": "DomainFairShareTableFragment";
}>;
export type DomainFairShareTableFragment$key = ReadonlyArray<{
  readonly " $data"?: DomainFairShareTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DomainFairShareTableFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "DomainFairShareTableFragment",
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
      "kind": "ScalarField",
      "name": "effectiveWeight",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "FairShareCalculationSnapshot",
      "kind": "LinkedField",
      "name": "calculationSnapshot",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fairShareFactor",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "averageDailyDecayedUsage",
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
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "updatedAt",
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DomainResourceGroupWarningIconFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "FairShareWeightSettingModal_DomainFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "UsageBucketModal_DomainFragment"
    }
  ],
  "type": "DomainFairShare",
  "abstractKey": null
};

(node as any).hash = "6a98109a71f05835cb682ec2d89fb5a6";

export default node;
