/**
 * @generated SignedSource<<2fb13f9c2af1476f95e84e4bd0b8f39f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpsertProjectFairShareWeightInput = {
  projectId: string;
  resourceGroupId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_ModifyProjectWeightMutation$variables = {
  input: UpsertProjectFairShareWeightInput;
};
export type FairShareWeightSettingModal_ModifyProjectWeightMutation$data = {
  readonly upsertProjectFairShareWeight: {
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  };
};
export type FairShareWeightSettingModal_ModifyProjectWeightMutation = {
  response: FairShareWeightSettingModal_ModifyProjectWeightMutation$data;
  variables: FairShareWeightSettingModal_ModifyProjectWeightMutation$variables;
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
    "name": "upsertProjectFairShareWeight",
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
    "name": "FairShareWeightSettingModal_ModifyProjectWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_ModifyProjectWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "449f4fdb4bd97162bd4bb4fdbdf89cb0",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_ModifyProjectWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_ModifyProjectWeightMutation(\n  $input: UpsertProjectFairShareWeightInput!\n) {\n  upsertProjectFairShareWeight(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "07944a5885359078560ebf1df9271679";

export default node;
