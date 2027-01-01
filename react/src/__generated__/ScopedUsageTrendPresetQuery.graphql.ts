/**
 * @generated SignedSource<<973f63c81a033d32aa2982553bbf5ac8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ScopedUsageTrendPresetQuery$variables = Record<PropertyKey, never>;
export type ScopedUsageTrendPresetQuery$data = {
  readonly publicMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly queryTemplate: string;
    }>;
  };
};
export type ScopedUsageTrendPresetQuery = {
  response: ScopedUsageTrendPresetQuery$data;
  variables: ScopedUsageTrendPresetQuery$variables;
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
    "name": "ScopedUsageTrendPresetQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ScopedUsageTrendPresetQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "8777dbd616cbf3a070a421d95ff1366c",
    "id": null,
    "metadata": {},
    "name": "ScopedUsageTrendPresetQuery",
    "operationKind": "query",
    "text": "query ScopedUsageTrendPresetQuery {\n  publicMetricPresets(filter: {metricName: {equals: \"backendai_container_utilization\"}, name: {iContains: \"Instant Value (sum)\"}}, orderBy: [{rank: ASC}], limit: 1) {\n    items {\n      queryTemplate\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2195baae95813ae21f1a31ba0e15cd9f";

export default node;
