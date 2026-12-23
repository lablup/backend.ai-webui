/**
 * @generated SignedSource<<c2babe2c89085d1ac450bc497958ce5f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminMetricPresetFilter = {
  AND?: ReadonlyArray<AdminMetricPresetFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminMetricPresetFilter> | null | undefined;
  OR?: ReadonlyArray<AdminMetricPresetFilter> | null | undefined;
  category?: MetricPresetCategoryRelationFilter | null | undefined;
  categoryId?: UUIDFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  metricName?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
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
export type MetricPresetCategoryRelationFilter = {
  every?: MetricPresetCategoryFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: MetricPresetCategoryFilter | null | undefined;
  some?: MetricPresetCategoryFilter | null | undefined;
};
export type MetricPresetCategoryFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type MetricPresetOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  rank?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type AdminPrometheusPresetQuery$variables = {
  filter?: AdminMetricPresetFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<MetricPresetOrderBy> | null | undefined;
};
export type AdminPrometheusPresetQuery$data = {
  readonly adminMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"PrometheusQueryPresetTableFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type AdminPrometheusPresetQuery = {
  response: AdminPrometheusPresetQuery$data;
  variables: AdminPrometheusPresetQuery$variables;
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
v4 = [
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
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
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
    "name": "AdminPrometheusPresetQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "MetricPresetPage",
        "kind": "LinkedField",
        "name": "adminMetricPresets",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "PrometheusQueryPresetTableFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminPrometheusPresetQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "MetricPresetPage",
        "kind": "LinkedField",
        "name": "adminMetricPresets",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPreset",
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
                "name": "categoryId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "metricName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "queryTemplate",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "timeWindow",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "targetType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "filterLabels",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "groupLabels",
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
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "MetricPresetCategory",
                "kind": "LinkedField",
                "name": "category",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v7/*: any*/)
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
  },
  "params": {
    "cacheID": "29ce6fedf748e56d0eea3e41f74b22c6",
    "id": null,
    "metadata": {},
    "name": "AdminPrometheusPresetQuery",
    "operationKind": "query",
    "text": "query AdminPrometheusPresetQuery(\n  $offset: Int\n  $limit: Int\n  $filter: AdminMetricPresetFilter\n  $orderBy: [MetricPresetOrderBy!]\n) {\n  adminMetricPresets(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      ...PrometheusQueryPresetTableFragment\n    }\n  }\n}\n\nfragment PrometheusQueryPresetEditorModalFragment on MetricPreset {\n  entityId\n  name\n  description\n  categoryId\n  metricName\n  queryTemplate\n  timeWindow\n  filterLabels\n  groupLabels\n  targetType\n}\n\nfragment PrometheusQueryPresetTableFragment on MetricPreset {\n  entityId\n  name\n  description\n  rank\n  categoryId\n  metricName\n  queryTemplate\n  timeWindow\n  targetType\n  filterLabels\n  groupLabels\n  createdAt\n  updatedAt\n  category {\n    entityId\n    name\n  }\n  ...PrometheusQueryPresetEditorModalFragment\n}\n"
  }
};
})();

(node as any).hash = "9c64699c9666b9b8ab0445a8936bd5dc";

export default node;
