/**
 * @generated SignedSource<<bca6d2b059a115a87b153ebb8a3b1bf5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpsertDomainFairShareWeightInput = {
  domainId: string;
  resourceGroupId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_ModifyDomainWeightMutation$variables = {
  input: UpsertDomainFairShareWeightInput;
};
export type FairShareWeightSettingModal_ModifyDomainWeightMutation$data = {
  readonly upsertDomainFairShareWeight: {
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  };
};
export type FairShareWeightSettingModal_ModifyDomainWeightMutation = {
  response: FairShareWeightSettingModal_ModifyDomainWeightMutation$data;
  variables: FairShareWeightSettingModal_ModifyDomainWeightMutation$variables;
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
    "name": "upsertDomainFairShareWeight",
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
    "name": "FairShareWeightSettingModal_ModifyDomainWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_ModifyDomainWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "708296de01be0b75b2374aec35f1195e",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_ModifyDomainWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_ModifyDomainWeightMutation(\n  $input: UpsertDomainFairShareWeightInput!\n) {\n  upsertDomainFairShareWeight(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "c45ea19f6ec8e0a0b1424232ba657929";

export default node;
