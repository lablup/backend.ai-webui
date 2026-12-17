/**
 * @generated SignedSource<<75c235fd1cd9d77eb14e145c0c1bce2b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ProjectFairShareTableFragment$data = ReadonlyArray<{
  readonly calculationSnapshot: {
    readonly averageDailyDecayedUsage: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly fairShareFactor: string;
  };
  readonly createdAt: string | null | undefined;
  readonly effectiveWeight: string;
  readonly id: string;
  readonly project: {
    readonly name: string;
    readonly state: ProjectState;
  } | null | undefined;
  readonly projectId: string;
  readonly updatedAt: string | null | undefined;
  readonly weight: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_ProjectFragment" | "ProjectResourceGroupWarningIconFragment" | "UsageBucketModal_ProjectFragment">;
  readonly " $fragmentType": "ProjectFairShareTableFragment";
}>;
export type ProjectFairShareTableFragment$key = ReadonlyArray<{
  readonly " $data"?: ProjectFairShareTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectFairShareTableFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ProjectFairShareTableFragment",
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
      "name": "ProjectResourceGroupWarningIconFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "FairShareWeightSettingModal_ProjectFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "UsageBucketModal_ProjectFragment"
    }
  ],
  "type": "ProjectFairShare",
  "abstractKey": null
};

(node as any).hash = "75cd6483fba437b1276ea311e9a87cb0";

export default node;
