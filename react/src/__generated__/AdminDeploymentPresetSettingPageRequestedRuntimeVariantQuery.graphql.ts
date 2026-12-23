/**
 * @generated SignedSource<<58b8523ccac216aa10ca7f796e15e81e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PresetTarget = "ARGS" | "ENV" | "%future added value";
export type PresetValueType = "BOOL" | "FLAG" | "FLOAT" | "INT" | "STR" | "%future added value";
export type AdminRuntimeVariantFilter = {
  AND?: ReadonlyArray<AdminRuntimeVariantFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminRuntimeVariantFilter> | null | undefined;
  OR?: ReadonlyArray<AdminRuntimeVariantFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  presets?: RuntimeVariantPresetRelationFilter | null | undefined;
  readsVfolderConfigFiles?: boolean | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type RuntimeVariantPresetRelationFilter = {
  every?: RuntimeVariantPresetFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: RuntimeVariantPresetFilter | null | undefined;
  some?: RuntimeVariantPresetFilter | null | undefined;
};
export type RuntimeVariantPresetFilter = {
  category?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  presetTarget?: PresetTargetEnumFilter | null | undefined;
  required?: boolean | null | undefined;
  runtimeVariantId?: UUIDFilter | null | undefined;
  runtimeVersion?: string | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  valueType?: PresetValueTypeEnumFilter | null | undefined;
};
export type PresetTargetEnumFilter = {
  equals?: PresetTarget | null | undefined;
  in?: ReadonlyArray<PresetTarget> | null | undefined;
  notEquals?: PresetTarget | null | undefined;
  notIn?: ReadonlyArray<PresetTarget> | null | undefined;
};
export type PresetValueTypeEnumFilter = {
  equals?: PresetValueType | null | undefined;
  in?: ReadonlyArray<PresetValueType> | null | undefined;
  notEquals?: PresetValueType | null | undefined;
  notIn?: ReadonlyArray<PresetValueType> | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery$variables = {
  filter?: AdminRuntimeVariantFilter | null | undefined;
  skip: boolean;
};
export type AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery$data = {
  readonly adminRuntimeVariants?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery = {
  response: AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery$data;
  variables: AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "RuntimeVariantPage",
            "kind": "LinkedField",
            "name": "adminRuntimeVariants",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "RuntimeVariantPage",
            "kind": "LinkedField",
            "name": "adminRuntimeVariants",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/),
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
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "be575f3b12ff1794bf8dc7d8a6de8067",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery",
    "operationKind": "query",
    "text": "query AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery(\n  $filter: AdminRuntimeVariantFilter\n  $skip: Boolean!\n) {\n  adminRuntimeVariants(filter: $filter, limit: 1) @skip(if: $skip) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0f644e29f1d2d26e77b343d58d45d011";

export default node;
