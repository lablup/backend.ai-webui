/**
 * @generated SignedSource<<ec514ca71751820e2aacf14d58afb375>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type PresetTarget = "ARGS" | "ENV" | "%future added value";
export type PresetValueType = "BOOL" | "FLAG" | "FLOAT" | "INT" | "STR" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIRuntimeVariantPresetTableFragment$data = ReadonlyArray<{
  readonly category: string | null | undefined;
  readonly createdAt: string;
  readonly defaultValue: string | null | undefined;
  readonly description: string | null | undefined;
  readonly displayName: string | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly key: string;
  readonly name: string;
  readonly presetTarget: PresetTarget;
  readonly rank: number;
  readonly required: boolean;
  readonly runtimeVariant: {
    readonly name: string;
  } | null | undefined;
  readonly runtimeVariantId: string;
  readonly uiOption: unknown | null | undefined;
  readonly updatedAt: string;
  readonly valueType: PresetValueType;
  readonly " $fragmentType": "BAIRuntimeVariantPresetTableFragment";
} | null | undefined>;
export type BAIRuntimeVariantPresetTableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIRuntimeVariantPresetTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIRuntimeVariantPresetTableFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIRuntimeVariantPresetTableFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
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
      "concreteType": "RuntimeVariant",
      "kind": "LinkedField",
      "name": "runtimeVariant",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    },
    {
      "kind": "RequiredField",
      "field": (v0/*: any*/),
      "action": "NONE"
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
  "type": "RuntimeVariantPreset",
  "abstractKey": null
};
})();

(node as any).hash = "0717692a6908205d85aa954d2fe10aab";

export default node;
