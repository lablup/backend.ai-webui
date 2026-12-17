/**
 * @generated SignedSource<<aafef47b71130e3670b04814cc33ff39>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PresetTarget = "ARGS" | "ENV" | "%future added value";
export type PresetValueType = "BOOL" | "FLAG" | "FLOAT" | "INT" | "STR" | "%future added value";
export type UpdateRuntimeVariantPresetInput = {
  addedVersion?: string | null | undefined;
  category?: string | null | undefined;
  defaultValue?: string | null | undefined;
  deprecatedVersion?: string | null | undefined;
  description?: string | null | undefined;
  displayName?: string | null | undefined;
  key?: string | null | undefined;
  name?: string | null | undefined;
  presetTarget?: PresetTarget | null | undefined;
  rank?: number | null | undefined;
  required?: boolean | null | undefined;
  uiOption?: unknown | null | undefined;
  valueType?: PresetValueType | null | undefined;
};
export type BAIRuntimeVariantPresetSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateRuntimeVariantPresetInput;
};
export type BAIRuntimeVariantPresetSettingModalUpdateMutation$data = {
  readonly updateRuntimeVariantPreset: {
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
export type BAIRuntimeVariantPresetSettingModalUpdateMutation = {
  response: BAIRuntimeVariantPresetSettingModalUpdateMutation$data;
  variables: BAIRuntimeVariantPresetSettingModalUpdateMutation$variables;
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
    "concreteType": "RuntimeVariantPreset",
    "kind": "LinkedField",
    "name": "updateRuntimeVariantPreset",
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
    "name": "BAIRuntimeVariantPresetSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIRuntimeVariantPresetSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9a62f7b9fd5053a4c31c4d1bec875953",
    "id": null,
    "metadata": {},
    "name": "BAIRuntimeVariantPresetSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation BAIRuntimeVariantPresetSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateRuntimeVariantPresetInput!\n) {\n  updateRuntimeVariantPreset(id: $id, input: $input) {\n    id\n    runtimeVariantId\n    name\n    description\n    rank\n    presetTarget\n    valueType\n    defaultValue\n    key\n    required\n    category\n    displayName\n    uiOption\n    createdAt\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "07bd649c736edaabaeff46af79dad1f9";

export default node;
