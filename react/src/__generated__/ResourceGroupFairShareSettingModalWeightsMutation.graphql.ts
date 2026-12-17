/**
 * @generated SignedSource<<5916445fcd4e1daf278bd32e55a09cf4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ReplaceSchedulingProfileFairShareWeightsInput = {
  weights: ReadonlyArray<FairShareResourceWeightInput>;
};
export type FairShareResourceWeightInput = {
  slotName: string;
  weight: string;
};
export type ResourceGroupFairShareSettingModalWeightsMutation$variables = {
  id: string;
  input: ReplaceSchedulingProfileFairShareWeightsInput;
};
export type ResourceGroupFairShareSettingModalWeightsMutation$data = {
  readonly replaceSchedulingProfileFairShareWeights: {
    readonly fairShare: {
      readonly resourceWeights: ReadonlyArray<{
        readonly slotName: string;
        readonly weight: string;
      }>;
    };
    readonly id: string;
  };
};
export type ResourceGroupFairShareSettingModalWeightsMutation = {
  response: ResourceGroupFairShareSettingModalWeightsMutation$data;
  variables: ResourceGroupFairShareSettingModalWeightsMutation$variables;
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
    "alias": null,
    "args": [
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
    "concreteType": "SchedulingProfile",
    "kind": "LinkedField",
    "name": "replaceSchedulingProfileFairShareWeights",
    "plural": false,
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
        "concreteType": "SchedulingFairShare",
        "kind": "LinkedField",
        "name": "fairShare",
        "plural": false,
        "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupFairShareSettingModalWeightsMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupFairShareSettingModalWeightsMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4b049faf587fbdc1b99a2d9256e14bde",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupFairShareSettingModalWeightsMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupFairShareSettingModalWeightsMutation(\n  $id: UUID!\n  $input: ReplaceSchedulingProfileFairShareWeightsInput!\n) {\n  replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {\n    id\n    fairShare {\n      resourceWeights {\n        slotName\n        weight\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3873438c11ccb0f097868a225fd7b966";

export default node;
