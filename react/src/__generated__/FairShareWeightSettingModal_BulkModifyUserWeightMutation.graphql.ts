/**
 * @generated SignedSource<<e4a8bc9f32f32800db0402c0eac530b5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AtomicBulkUpsertUserFairShareWeightsInput = {
  items: ReadonlyArray<UserFairShareWeightItemInput>;
  resourceGroupId: string;
};
export type UserFairShareWeightItemInput = {
  projectId: string;
  userId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_BulkModifyUserWeightMutation$variables = {
  input: AtomicBulkUpsertUserFairShareWeightsInput;
};
export type FairShareWeightSettingModal_BulkModifyUserWeightMutation$data = {
  readonly atomicBulkUpsertUserFairShareWeights: ReadonlyArray<{
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  }>;
};
export type FairShareWeightSettingModal_BulkModifyUserWeightMutation = {
  response: FairShareWeightSettingModal_BulkModifyUserWeightMutation$data;
  variables: FairShareWeightSettingModal_BulkModifyUserWeightMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "UserFairShare",
    "kind": "LinkedField",
    "name": "atomicBulkUpsertUserFairShareWeights",
    "plural": true,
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
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "FairShareWeightSettingModal_BulkModifyUserWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_BulkModifyUserWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "207bac8f6e727a67ce2340ba5df64fb1",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_BulkModifyUserWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_BulkModifyUserWeightMutation(\n  $input: AtomicBulkUpsertUserFairShareWeightsInput!\n) {\n  atomicBulkUpsertUserFairShareWeights(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "83741fb03e2c945f94478d67cd5bc4c6";

export default node;
