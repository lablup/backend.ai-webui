/**
 * @generated SignedSource<<9840d200755a29fa71af904a58530704>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupFairShareSettingModalFragment$data = {
  readonly name: string;
  readonly resourceInfo: {
    readonly capacity: ReadonlyArray<{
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
    readonly name: string;
    readonly resourceGroups: {
      readonly totalCount: number;
    };
  } | null | undefined;
  readonly " $fragmentType": "ResourceGroupFairShareSettingModalFragment";
};
export type ResourceGroupFairShareSettingModalFragment$key = {
  readonly " $data"?: ResourceGroupFairShareSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupFairShareSettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourceGroupFairShareSettingModalFragment",
  "selections": [
    (v0/*: any*/),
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
          "selections": [
            (v1/*: any*/)
          ],
          "storageKey": null
        }
      ],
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
          "name": "entityId",
          "storageKey": null
        },
        (v0/*: any*/),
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
                (v1/*: any*/),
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
        },
        {
          "alias": null,
          "args": [
            {
              "kind": "Literal",
              "name": "limit",
              "value": 1
            }
          ],
          "concreteType": "ResourceGroupPage",
          "kind": "LinkedField",
          "name": "resourceGroups",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "totalCount",
              "storageKey": null
            }
          ],
          "storageKey": "resourceGroups(limit:1)"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};
})();

(node as any).hash = "fc2f43e107552a3382d958d0fb5e84ea";

export default node;
