/**
 * @generated SignedSource<<c077c23f743db6ef1564cc3412387207>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useSessionUtilizationPresetQuery$variables = Record<PropertyKey, never>;
export type useSessionUtilizationPresetQuery$data = {
  readonly publicMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type useSessionUtilizationPresetQuery = {
  response: useSessionUtilizationPresetQuery$data;
  variables: useSessionUtilizationPresetQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "metricName": {
        "equals": "backendai_container_utilization"
      },
      "name": {
        "iContains": "Instant Value (sum)"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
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
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useSessionUtilizationPresetQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "MetricPresetPage",
        "kind": "LinkedField",
        "name": "publicMetricPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "publicMetricPresets(filter:{\"metricName\":{\"equals\":\"backendai_container_utilization\"},\"name\":{\"iContains\":\"Instant Value (sum)\"}},limit:1,orderBy:[{\"rank\":\"ASC\"}])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useSessionUtilizationPresetQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "MetricPresetPage",
        "kind": "LinkedField",
        "name": "publicMetricPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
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
        "storageKey": "publicMetricPresets(filter:{\"metricName\":{\"equals\":\"backendai_container_utilization\"},\"name\":{\"iContains\":\"Instant Value (sum)\"}},limit:1,orderBy:[{\"rank\":\"ASC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "55aca8477cd1b38c91c6c31ac01e8606",
    "id": null,
    "metadata": {},
    "name": "useSessionUtilizationPresetQuery",
    "operationKind": "query",
    "text": "query useSessionUtilizationPresetQuery {\n  publicMetricPresets(filter: {metricName: {equals: \"backendai_container_utilization\"}, name: {iContains: \"Instant Value (sum)\"}}, orderBy: [{rank: ASC}], limit: 1) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "07de20173b3ab2f1fe6f97b81cf91241";

export default node;
