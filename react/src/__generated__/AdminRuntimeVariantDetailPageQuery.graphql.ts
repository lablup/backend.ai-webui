/**
 * @generated SignedSource<<d686b2e1e503ca94d1b1f9bb6ae7d3ea>>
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
export type AdminRuntimeVariantDetailPageQuery$variables = {
  filter?: AdminRuntimeVariantFilter | null | undefined;
  parameterLimit: number;
  parameterOffset: number;
  presetLimit: number;
  presetOffset: number;
  skip: boolean;
};
export type AdminRuntimeVariantDetailPageQuery$data = {
  readonly adminRuntimeVariants?: {
    readonly items: ReadonlyArray<{
      readonly defaultModelDefinition: unknown;
      readonly deploymentRevisionPresets: {
        readonly items: ReadonlyArray<{
          readonly id: string;
          readonly name: string;
          readonly resourceSlots: ReadonlyArray<{
            readonly quantity: string;
            readonly slotName: string;
          }>;
        }>;
        readonly totalCount: number;
      };
      readonly description: string | null | undefined;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly presets: {
        readonly items: ReadonlyArray<{
          readonly defaultValue: string | null | undefined;
          readonly displayName: string | null | undefined;
          readonly id: string;
          readonly key: string;
          readonly name: string;
        }>;
        readonly totalCount: number;
      };
    }>;
  };
};
export type AdminRuntimeVariantDetailPageQuery = {
  response: AdminRuntimeVariantDetailPageQuery$data;
  variables: AdminRuntimeVariantDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "parameterLimit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "parameterOffset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "presetLimit"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "presetOffset"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skip"
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v9 = [
  {
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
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
              (v6/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              (v7/*: any*/),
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
                "name": "defaultModelDefinition",
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Variable",
                    "name": "limit",
                    "variableName": "parameterLimit"
                  },
                  {
                    "kind": "Variable",
                    "name": "offset",
                    "variableName": "parameterOffset"
                  }
                ],
                "concreteType": "RuntimeVariantPresetPage",
                "kind": "LinkedField",
                "name": "presets",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariantPreset",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v6/*: any*/),
                      (v7/*: any*/),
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
                        "name": "key",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "defaultValue",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Variable",
                    "name": "limit",
                    "variableName": "presetLimit"
                  },
                  {
                    "kind": "Variable",
                    "name": "offset",
                    "variableName": "presetOffset"
                  }
                ],
                "concreteType": "DeploymentRevisionPresetPage",
                "kind": "LinkedField",
                "name": "deploymentRevisionPresets",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "DeploymentRevisionPreset",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v6/*: any*/),
                      (v7/*: any*/),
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
                      }
                    ],
                    "storageKey": null
                  }
                ],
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
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminRuntimeVariantDetailPageQuery",
    "selections": (v9/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v5/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminRuntimeVariantDetailPageQuery",
    "selections": (v9/*: any*/)
  },
  "params": {
    "cacheID": "1c67c7f9667f5fa2dabc43aa14010cfe",
    "id": null,
    "metadata": {},
    "name": "AdminRuntimeVariantDetailPageQuery",
    "operationKind": "query",
    "text": "query AdminRuntimeVariantDetailPageQuery(\n  $filter: AdminRuntimeVariantFilter\n  $skip: Boolean!\n  $parameterLimit: Int!\n  $parameterOffset: Int!\n  $presetLimit: Int!\n  $presetOffset: Int!\n) {\n  adminRuntimeVariants(filter: $filter, limit: 1) @skip(if: $skip) {\n    items {\n      id\n      entityId\n      name\n      description\n      defaultModelDefinition\n      presets(limit: $parameterLimit, offset: $parameterOffset) {\n        totalCount\n        items {\n          id\n          name\n          displayName\n          key\n          defaultValue\n        }\n      }\n      deploymentRevisionPresets(limit: $presetLimit, offset: $presetOffset) {\n        totalCount\n        items {\n          id\n          name\n          resourceSlots {\n            slotName\n            quantity\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "76d08f844464f1155ec542b89a46a86b";

export default node;
