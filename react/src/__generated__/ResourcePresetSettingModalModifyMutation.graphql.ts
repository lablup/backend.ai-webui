/**
 * @generated SignedSource<<0fa2cdfef74136271ebf8f530cb10d25>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateResourcePresetInput = {
  name?: string | null | undefined;
  resourceSlots?: ReadonlyArray<ResourceSlotQuantityInput> | null | undefined;
  sharedMemory?: number | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type ResourcePresetSettingModalModifyMutation$variables = {
  id: string;
  input: UpdateResourcePresetInput;
};
export type ResourcePresetSettingModalModifyMutation$data = {
  readonly updateResourcePreset: {
    readonly id: string;
    readonly name: string;
    readonly resourceSlots: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly sharedMemory: number | null | undefined;
  };
};
export type ResourcePresetSettingModalModifyMutation = {
  response: ResourcePresetSettingModalModifyMutation$data;
  variables: ResourcePresetSettingModalModifyMutation$variables;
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
    "concreteType": "ResourcePreset",
    "kind": "LinkedField",
    "name": "updateResourcePreset",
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
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceSlotQuantity",
        "kind": "LinkedField",
        "name": "resourceSlots",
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
            "name": "quantity",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "sharedMemory",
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
    "name": "ResourcePresetSettingModalModifyMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetSettingModalModifyMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "62fc5ff36a1cf86ee9d4af3cfaaa6a78",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalModifyMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePresetSettingModalModifyMutation(\n  $id: UUID!\n  $input: UpdateResourcePresetInput!\n) {\n  updateResourcePreset(id: $id, input: $input) {\n    id\n    name\n    resourceSlots {\n      slotName\n      quantity\n    }\n    sharedMemory\n  }\n}\n"
  }
};
})();

(node as any).hash = "b0de5e4ccba82054e1c75a38fd456592";

export default node;
