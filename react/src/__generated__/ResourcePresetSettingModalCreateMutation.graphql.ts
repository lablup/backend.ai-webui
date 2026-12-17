/**
 * @generated SignedSource<<98cebc50eaeb8dbe451be258bf4d937f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateResourcePresetInput = {
  name: string;
  resourceGroupId: string;
  resourceSlots: ReadonlyArray<ResourceSlotQuantityInput>;
  sharedMemory?: number | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type ResourcePresetSettingModalCreateMutation$variables = {
  input: CreateResourcePresetInput;
};
export type ResourcePresetSettingModalCreateMutation$data = {
  readonly createResourcePreset: {
    readonly id: string;
  };
};
export type ResourcePresetSettingModalCreateMutation = {
  response: ResourcePresetSettingModalCreateMutation$data;
  variables: ResourcePresetSettingModalCreateMutation$variables;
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
    "concreteType": "ResourcePreset",
    "kind": "LinkedField",
    "name": "createResourcePreset",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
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
    "name": "ResourcePresetSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b44da2c33f2a6c7af3aad503fb9f1f0a",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePresetSettingModalCreateMutation(\n  $input: CreateResourcePresetInput!\n) {\n  createResourcePreset(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "3a7b76e6c191d6b12f65f6666d5e4d60";

export default node;
