/**
 * @generated SignedSource<<1e3119b53b57a9e678e56f35100d6d46>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AtomicBulkUpsertProjectFairShareWeightsInput = {
  items: ReadonlyArray<ProjectFairShareWeightItemInput>;
  resourceGroupId: string;
};
export type ProjectFairShareWeightItemInput = {
  projectId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_BulkModifyProjectWeightMutation$variables = {
  input: AtomicBulkUpsertProjectFairShareWeightsInput;
};
export type FairShareWeightSettingModal_BulkModifyProjectWeightMutation$data = {
  readonly atomicBulkUpsertProjectFairShareWeights: ReadonlyArray<{
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  }>;
};
export type FairShareWeightSettingModal_BulkModifyProjectWeightMutation = {
  response: FairShareWeightSettingModal_BulkModifyProjectWeightMutation$data;
  variables: FairShareWeightSettingModal_BulkModifyProjectWeightMutation$variables;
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
    "concreteType": "ProjectFairShare",
    "kind": "LinkedField",
    "name": "atomicBulkUpsertProjectFairShareWeights",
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
    "name": "FairShareWeightSettingModal_BulkModifyProjectWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_BulkModifyProjectWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "85f59d78489633ba16fe657469bc056a",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_BulkModifyProjectWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_BulkModifyProjectWeightMutation(\n  $input: AtomicBulkUpsertProjectFairShareWeightsInput!\n) {\n  atomicBulkUpsertProjectFairShareWeights(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "eca8f4a97d4373a32c2eada42302ccb3";

export default node;
