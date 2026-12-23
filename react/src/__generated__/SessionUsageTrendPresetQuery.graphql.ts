/**
 * @generated SignedSource<<5051359d78a1ab2558a1cf8834dcfd1a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionUsageTrendPresetQuery$variables = Record<PropertyKey, never>;
export type SessionUsageTrendPresetQuery$data = {
  readonly publicMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly queryTemplate: string;
    }>;
  };
};
export type SessionUsageTrendPresetQuery = {
  response: SessionUsageTrendPresetQuery$data;
  variables: SessionUsageTrendPresetQuery$variables;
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
    "name": "SessionUsageTrendPresetQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "SessionUsageTrendPresetQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "2bd5ef664023c660d4e06c104a7f7ca3",
    "id": null,
    "metadata": {},
    "name": "SessionUsageTrendPresetQuery",
    "operationKind": "query",
    "text": "query SessionUsageTrendPresetQuery {\n  publicMetricPresets(filter: {metricName: {equals: \"backendai_container_utilization\"}, name: {iContains: \"Instant Value (sum)\"}}, orderBy: [{rank: ASC}], limit: 1) {\n    items {\n      queryTemplate\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5dcf37a2dcaae5724ccea99430711625";

export default node;
