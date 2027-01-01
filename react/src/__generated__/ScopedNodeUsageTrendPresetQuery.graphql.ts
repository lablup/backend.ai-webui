/**
 * @generated SignedSource<<ca696b64e0a150e6de2698d157ed6af4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type ScopedNodeUsageTrendPresetQuery$variables = Record<PropertyKey, never>;
export type ScopedNodeUsageTrendPresetQuery$data = {
  readonly cpu: {
    readonly items: ReadonlyArray<{
      readonly queryTemplate: string;
      readonly targetType: MetricPresetTargetType | null | undefined;
    }>;
  };
  readonly memory: {
    readonly items: ReadonlyArray<{
      readonly queryTemplate: string;
      readonly targetType: MetricPresetTargetType | null | undefined;
    }>;
  };
};
export type ScopedNodeUsageTrendPresetQuery = {
  response: ScopedNodeUsageTrendPresetQuery$data;
  variables: ScopedNodeUsageTrendPresetQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "rank": "ASC"
    }
  ]
},
v1 = [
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "targetType",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v2 = [
  {
    "alias": "cpu",
    "args": [
      {
        "kind": "Literal",
        "name": "filter",
        "value": {
          "metricName": {
            "equals": "node_cpu_seconds_total"
          },
          "name": {
            "equals": "Node CPU Utilization"
          }
        }
      },
      (v0/*: any*/)
    ],
    "concreteType": "MetricPresetPage",
    "kind": "LinkedField",
    "name": "publicMetricPresets",
    "plural": false,
    "selections": (v1/*: any*/),
    "storageKey": "publicMetricPresets(filter:{\"metricName\":{\"equals\":\"node_cpu_seconds_total\"},\"name\":{\"equals\":\"Node CPU Utilization\"}},orderBy:[{\"rank\":\"ASC\"}])"
  },
  {
    "alias": "memory",
    "args": [
      {
        "kind": "Literal",
        "name": "filter",
        "value": {
          "metricName": {
            "equals": "node_memory_MemAvailable_bytes"
          },
          "name": {
            "equals": "Node Memory Utilization"
          }
        }
      },
      (v0/*: any*/)
    ],
    "concreteType": "MetricPresetPage",
    "kind": "LinkedField",
    "name": "publicMetricPresets",
    "plural": false,
    "selections": (v1/*: any*/),
    "storageKey": "publicMetricPresets(filter:{\"metricName\":{\"equals\":\"node_memory_MemAvailable_bytes\"},\"name\":{\"equals\":\"Node Memory Utilization\"}},orderBy:[{\"rank\":\"ASC\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ScopedNodeUsageTrendPresetQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ScopedNodeUsageTrendPresetQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "e8480ad061af7c40f2611476e868d01e",
    "id": null,
    "metadata": {},
    "name": "ScopedNodeUsageTrendPresetQuery",
    "operationKind": "query",
    "text": "query ScopedNodeUsageTrendPresetQuery {\n  cpu: publicMetricPresets(filter: {metricName: {equals: \"node_cpu_seconds_total\"}, name: {equals: \"Node CPU Utilization\"}}, orderBy: [{rank: ASC}]) {\n    items {\n      queryTemplate\n      targetType\n    }\n  }\n  memory: publicMetricPresets(filter: {metricName: {equals: \"node_memory_MemAvailable_bytes\"}, name: {equals: \"Node Memory Utilization\"}}, orderBy: [{rank: ASC}]) {\n    items {\n      queryTemplate\n      targetType\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "4a9a57a0ec778bbc141bf6ec360d5187";

export default node;
