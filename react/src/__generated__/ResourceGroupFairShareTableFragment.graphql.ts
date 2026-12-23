/**
 * @generated SignedSource<<08978d60792a644ff3b0384fb4d06099>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupFairShareTableFragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly entityId: string;
  readonly id: string;
  readonly isActive: boolean;
  readonly name: string;
  readonly resourceInfo: {
    readonly capacity: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly used: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
  };
  readonly schedulingProfile: {
    readonly entityId: string;
    readonly fairShare: {
      readonly defaultWeight: string;
      readonly halfLifeDays: number;
      readonly lookbackDays: number;
      readonly resourceWeights: ReadonlyArray<{
        readonly slotName: string;
        readonly weight: string;
      }>;
    };
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "ResourceGroupFairShareTableFragment";
}>;
export type ResourceGroupFairShareTableFragment$key = ReadonlyArray<{
  readonly " $data"?: ResourceGroupFairShareTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupFairShareTableFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v4 = [
  (v3/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ResourceGroupFairShareTableFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isActive",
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
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        (v1/*: any*/),
        (v2/*: any*/),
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
                (v3/*: any*/),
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
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceInfo",
      "kind": "LinkedField",
      "name": "resourceInfo",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "capacity",
          "plural": true,
          "selections": (v4/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "used",
          "plural": true,
          "selections": (v4/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};
})();

(node as any).hash = "dc22725d86db08b42847567ed15bb6f6";

export default node;
