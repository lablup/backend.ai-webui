/**
 * @generated SignedSource<<936c68f5fc77a8c25932a8848f9acd39>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PresetTarget = "ARGS" | "ENV" | "%future added value";
export type PresetValueType = "BOOL" | "FLAG" | "FLOAT" | "INT" | "STR" | "%future added value";
export type CreateRuntimeVariantPresetInput = {
  addedVersion?: string | null | undefined;
  category?: string | null | undefined;
  defaultValue?: string | null | undefined;
  deprecatedVersion?: string | null | undefined;
  description?: string | null | undefined;
  displayName?: string | null | undefined;
  key: string;
  name: string;
  presetTarget: PresetTarget;
  required?: boolean | null | undefined;
  runtimeVariantId: string;
  uiOption?: unknown | null | undefined;
  valueType: PresetValueType;
};
export type BAIRuntimeVariantPresetSettingModalCreateMutation$variables = {
  input: CreateRuntimeVariantPresetInput;
};
export type BAIRuntimeVariantPresetSettingModalCreateMutation$data = {
  readonly adminCreateRuntimeVariantPreset: {
    readonly category: string | null | undefined;
    readonly createdAt: string;
    readonly defaultValue: string | null | undefined;
    readonly description: string | null | undefined;
    readonly displayName: string | null | undefined;
    readonly id: string;
    readonly key: string;
    readonly name: string;
    readonly presetTarget: PresetTarget;
    readonly rank: number;
    readonly required: boolean;
    readonly runtimeVariantId: string;
    readonly uiOption: unknown | null | undefined;
    readonly updatedAt: string;
    readonly valueType: PresetValueType;
  };
};
export type BAIRuntimeVariantPresetSettingModalCreateMutation = {
  response: BAIRuntimeVariantPresetSettingModalCreateMutation$data;
  variables: BAIRuntimeVariantPresetSettingModalCreateMutation$variables;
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
    "concreteType": "RuntimeVariantPreset",
    "kind": "LinkedField",
    "name": "adminCreateRuntimeVariantPreset",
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
        "name": "runtimeVariantId",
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
        "kind": "ScalarField",
        "name": "description",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "rank",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "presetTarget",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "valueType",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultValue",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "key",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "required",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "category",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "displayName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "uiOption",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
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
    "name": "BAIRuntimeVariantPresetSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIRuntimeVariantPresetSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "fb1177891c674f433ab47cd8687f4ecf",
    "id": null,
    "metadata": {},
    "name": "BAIRuntimeVariantPresetSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation BAIRuntimeVariantPresetSettingModalCreateMutation(\n  $input: CreateRuntimeVariantPresetInput!\n) {\n  adminCreateRuntimeVariantPreset(input: $input) {\n    id\n    runtimeVariantId\n    name\n    description\n    rank\n    presetTarget\n    valueType\n    defaultValue\n    key\n    required\n    category\n    displayName\n    uiOption\n    createdAt\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "a6701c167215b2766c4e63529d02c125";

export default node;
