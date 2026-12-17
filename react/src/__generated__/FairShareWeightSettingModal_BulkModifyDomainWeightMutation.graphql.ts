/**
 * @generated SignedSource<<73d096df082fe7f1323b47732e8b1aea>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AtomicBulkUpsertDomainFairShareWeightsInput = {
  items: ReadonlyArray<DomainFairShareWeightItemInput>;
  resourceGroupId: string;
};
export type DomainFairShareWeightItemInput = {
  domainId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_BulkModifyDomainWeightMutation$variables = {
  input: AtomicBulkUpsertDomainFairShareWeightsInput;
};
export type FairShareWeightSettingModal_BulkModifyDomainWeightMutation$data = {
  readonly atomicBulkUpsertDomainFairShareWeights: ReadonlyArray<{
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  }>;
};
export type FairShareWeightSettingModal_BulkModifyDomainWeightMutation = {
  response: FairShareWeightSettingModal_BulkModifyDomainWeightMutation$data;
  variables: FairShareWeightSettingModal_BulkModifyDomainWeightMutation$variables;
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
    "concreteType": "DomainFairShare",
    "kind": "LinkedField",
    "name": "atomicBulkUpsertDomainFairShareWeights",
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
    "name": "FairShareWeightSettingModal_BulkModifyDomainWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_BulkModifyDomainWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "46c023d978e2acdc49aa2e86eae701e1",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_BulkModifyDomainWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_BulkModifyDomainWeightMutation(\n  $input: AtomicBulkUpsertDomainFairShareWeightsInput!\n) {\n  atomicBulkUpsertDomainFairShareWeights(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "9d7dced80474210578814c86315742f6";

export default node;
