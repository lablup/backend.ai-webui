/**
 * @generated SignedSource<<a9ebbdf4c8cb58339d06df59f80a3473>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ReplaceSchedulingProfileFairShareWeightsInput = {
  weights: ReadonlyArray<FairShareResourceWeightInput>;
};
export type FairShareResourceWeightInput = {
  slotName: string;
  weight: string;
};
export type SchedulingProfileEditFormWeightsMutation$variables = {
  id: string;
  input: ReplaceSchedulingProfileFairShareWeightsInput;
};
export type SchedulingProfileEditFormWeightsMutation$data = {
  readonly replaceSchedulingProfileFairShareWeights: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"SchedulingFairShareSettingsFragment">;
  };
};
export type SchedulingProfileEditFormWeightsMutation = {
  response: SchedulingProfileEditFormWeightsMutation$data;
  variables: SchedulingProfileEditFormWeightsMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulingProfileEditFormWeightsMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "replaceSchedulingProfileFairShareWeights",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingFairShareSettingsFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileEditFormWeightsMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "replaceSchedulingProfileFairShareWeights",
        "plural": false,
        "selections": [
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
      }
    ]
  },
  "params": {
    "cacheID": "027614f476fa8efd6fe22198611088e3",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileEditFormWeightsMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulingProfileEditFormWeightsMutation(\n  $id: UUID!\n  $input: ReplaceSchedulingProfileFairShareWeightsInput!\n) {\n  replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {\n    id\n    ...SchedulingFairShareSettingsFragment\n  }\n}\n\nfragment SchedulingFairShareSettingsFragment on SchedulingProfile {\n  fairShare {\n    halfLifeDays\n    lookbackDays\n    defaultWeight\n    resourceWeights {\n      slotName\n      weight\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "34d0c7d5291d8a34aacdcb00fec612f9";

export default node;
