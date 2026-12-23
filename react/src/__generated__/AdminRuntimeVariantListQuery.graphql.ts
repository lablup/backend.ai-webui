/**
 * @generated SignedSource<<a5daa3822c50b4cb1091ebda608fd4cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type OrderDirection = "ASC" | "DESC" | "%future added value";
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
export type RuntimeVariantOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type AdminRuntimeVariantListQuery$variables = {
  filter?: AdminRuntimeVariantFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<RuntimeVariantOrderBy> | null | undefined;
};
export type AdminRuntimeVariantListQuery$data = {
  readonly adminRuntimeVariants: {
    readonly items: ReadonlyArray<{
      readonly defaultModelDefinition: unknown;
      readonly deploymentRevisionPresets: {
        readonly totalCount: number;
      };
      readonly description: string | null | undefined;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly presets: {
        readonly totalCount: number;
      };
    }>;
    readonly totalCount: number;
  };
};
export type AdminRuntimeVariantListQuery = {
  response: AdminRuntimeVariantListQuery$data;
  variables: AdminRuntimeVariantListQuery$variables;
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
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = [
  (v4/*: any*/)
],
v6 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "filter",
        "variableName": "filter"
      },
      {
        "kind": "Variable",
        "name": "limit",
        "variableName": "limit"
      },
      {
        "kind": "Variable",
        "name": "offset",
        "variableName": "offset"
      },
      {
        "kind": "Variable",
        "name": "orderBy",
        "variableName": "orderBy"
      }
    ],
    "concreteType": "RuntimeVariantPage",
    "kind": "LinkedField",
    "name": "adminRuntimeVariants",
    "plural": false,
    "selections": [
      (v4/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "RuntimeVariant",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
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
            "name": "entityId",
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
            "name": "defaultModelDefinition",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "RuntimeVariantPresetPage",
            "kind": "LinkedField",
            "name": "presets",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPresetPage",
            "kind": "LinkedField",
            "name": "deploymentRevisionPresets",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminRuntimeVariantListQuery",
    "selections": (v6/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminRuntimeVariantListQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "c2ee9b3ff8e9b7aaa93ed42ab5a1d587",
    "id": null,
    "metadata": {},
    "name": "AdminRuntimeVariantListQuery",
    "operationKind": "query",
    "text": "query AdminRuntimeVariantListQuery(\n  $filter: AdminRuntimeVariantFilter\n  $orderBy: [RuntimeVariantOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  adminRuntimeVariants(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      description\n      defaultModelDefinition\n      presets {\n        totalCount\n      }\n      deploymentRevisionPresets {\n        totalCount\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0ba68f2964c40118c145f0d1abf172b0";

export default node;
