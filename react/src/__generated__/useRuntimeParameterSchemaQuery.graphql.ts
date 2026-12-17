/**
 * @generated SignedSource<<fae25d4ec56461c7de15cb9555020752>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type PresetTarget = "ARGS" | "ENV" | "%future added value";
export type PresetValueType = "BOOL" | "FLAG" | "FLOAT" | "INT" | "STR" | "%future added value";
export type RuntimeVariantFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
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
export type useRuntimeParameterSchemaQuery$variables = {
  filter?: RuntimeVariantFilter | null | undefined;
};
export type useRuntimeParameterSchemaQuery$data = {
  readonly publicRuntimeVariants: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly presets: {
        readonly items: ReadonlyArray<{
          readonly category: string | null | undefined;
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
          readonly uiOption: unknown | null | undefined;
          readonly valueType: PresetValueType;
        }>;
      };
    }>;
  }, unknown>;
};
export type useRuntimeParameterSchemaQuery = {
  response: useRuntimeParameterSchemaQuery$data;
  variables: useRuntimeParameterSchemaQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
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
  "name": "publicRuntimeVariants",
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
        (v1/*: any*/),
        (v2/*: any*/),
        (v3/*: any*/),
        {
          "alias": null,
          "args": [
            {
              "kind": "Literal",
              "name": "limit",
              "value": 100
            },
            {
              "kind": "Literal",
              "name": "orderBy",
              "value": [
                {
                  "rank": "ASC"
                }
              ]
            }
          ],
          "concreteType": "RuntimeVariantPresetPage",
          "kind": "LinkedField",
          "name": "presets",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "RuntimeVariantPreset",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v1/*: any*/),
                (v2/*: any*/),
                (v3/*: any*/),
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
                  "name": "required",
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
                  "name": "uiOption",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": "presets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useRuntimeParameterSchemaQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v4/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useRuntimeParameterSchemaQuery",
    "selections": [
      (v4/*: any*/)
    ]
  },
  "params": {
    "cacheID": "d416a8727e807e73791432cec113774f",
    "id": null,
    "metadata": {},
    "name": "useRuntimeParameterSchemaQuery",
    "operationKind": "query",
    "text": "query useRuntimeParameterSchemaQuery(\n  $filter: RuntimeVariantFilter\n) {\n  publicRuntimeVariants(filter: $filter, limit: 1) {\n    items {\n      id\n      entityId\n      name\n      presets(orderBy: [{rank: ASC}], limit: 100) {\n        items {\n          id\n          entityId\n          name\n          description\n          rank\n          category\n          displayName\n          required\n          presetTarget\n          valueType\n          defaultValue\n          key\n          uiOption\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "14c47482d58a6dd220d93af2ff9f5bb3";

export default node;
