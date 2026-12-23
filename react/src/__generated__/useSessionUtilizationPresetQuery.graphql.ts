/**
 * @generated SignedSource<<597ae2ca9d07475e886324fb85c7948a>>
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
      readonly queryTemplate: string;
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
    "alias": null,
    "args": [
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "queryTemplate",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": "publicMetricPresets(filter:{\"metricName\":{\"equals\":\"backendai_container_utilization\"},\"name\":{\"iContains\":\"Instant Value (sum)\"}},limit:1,orderBy:[{\"rank\":\"ASC\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useSessionUtilizationPresetQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useSessionUtilizationPresetQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "e5925aab1ac0e394ecaf035d2ca4f4f5",
    "id": null,
    "metadata": {},
    "name": "useSessionUtilizationPresetQuery",
    "operationKind": "query",
    "text": "query useSessionUtilizationPresetQuery {\n  publicMetricPresets(filter: {metricName: {equals: \"backendai_container_utilization\"}, name: {iContains: \"Instant Value (sum)\"}}, orderBy: [{rank: ASC}], limit: 1) {\n    items {\n      queryTemplate\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "98d44fd3e4f21ab8e228b88e258304e6";

export default node;
