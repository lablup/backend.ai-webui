/**
 * @generated SignedSource<<c8fbf8092f54b458ceab5fc7f7fe7ee6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpsertUserFairShareWeightInput = {
  projectId: string;
  resourceGroupId: string;
  userId: string;
  weight?: string | null | undefined;
};
export type FairShareWeightSettingModal_ModifyUserWeightMutation$variables = {
  input: UpsertUserFairShareWeightInput;
};
export type FairShareWeightSettingModal_ModifyUserWeightMutation$data = {
  readonly upsertUserFairShareWeight: {
    readonly effectiveWeight: string;
    readonly id: string;
    readonly updatedAt: string | null | undefined;
    readonly weight: string | null | undefined;
  };
};
export type FairShareWeightSettingModal_ModifyUserWeightMutation = {
  response: FairShareWeightSettingModal_ModifyUserWeightMutation$data;
  variables: FairShareWeightSettingModal_ModifyUserWeightMutation$variables;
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
    "name": "upsertUserFairShareWeight",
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
    "name": "FairShareWeightSettingModal_ModifyUserWeightMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FairShareWeightSettingModal_ModifyUserWeightMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "82bcc451803ac878f37137c974785bfd",
    "id": null,
    "metadata": {},
    "name": "FairShareWeightSettingModal_ModifyUserWeightMutation",
    "operationKind": "mutation",
    "text": "mutation FairShareWeightSettingModal_ModifyUserWeightMutation(\n  $input: UpsertUserFairShareWeightInput!\n) {\n  upsertUserFairShareWeight(input: $input) {\n    id\n    weight\n    effectiveWeight\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "baa1e5171eeba4687819ed742378f986";

export default node;
