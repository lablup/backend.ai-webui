/**
 * @generated SignedSource<<b3ba2af2086577fcd972f8acd4bdddef>>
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
export type SchedulingProfileCreateModalWeightsMutation$variables = {
  id: string;
  input: ReplaceSchedulingProfileFairShareWeightsInput;
};
export type SchedulingProfileCreateModalWeightsMutation$data = {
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
export type SchedulingProfileCreateModalWeightsMutation = {
  response: SchedulingProfileCreateModalWeightsMutation$data;
  variables: SchedulingProfileCreateModalWeightsMutation$variables;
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
    "name": "SchedulingProfileCreateModalWeightsMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileCreateModalWeightsMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9d34de3013caf8a6cff2d911d2e08d5e",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileCreateModalWeightsMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulingProfileCreateModalWeightsMutation(\n  $id: UUID!\n  $input: ReplaceSchedulingProfileFairShareWeightsInput!\n) {\n  replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {\n    id\n    fairShare {\n      resourceWeights {\n        slotName\n        weight\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "64f10f5267fa626f496a74ed29328dd4";

export default node;
