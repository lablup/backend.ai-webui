/**
 * @generated SignedSource<<a4e06713212eb9ae6ac2687a6db948a0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type QueryTimeRangeInput = {
  end: string;
  start: string;
  step: string;
};
export type ExecuteQueryDefinitionOptionsInput = {
  filterLabels?: ReadonlyArray<MetricLabelEntryInput> | null | undefined;
  groupLabels?: ReadonlyArray<string> | null | undefined;
};
export type MetricLabelEntryInput = {
  key: string;
  value: string;
};
export type NodeGpuUtilizationPanelResultQuery$variables = {
  id: string;
  options?: ExecuteQueryDefinitionOptionsInput | null | undefined;
  timeRange: QueryTimeRangeInput;
};
export type NodeGpuUtilizationPanelResultQuery$data = {
  readonly prometheusQueryPresetResult: Result<{
    readonly result: ReadonlyArray<{
      readonly metric: ReadonlyArray<{
        readonly key: string;
        readonly value: string;
      }>;
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
    readonly status: string;
  } | null | undefined, unknown>;
};
export type NodeGpuUtilizationPanelResultQuery = {
  response: NodeGpuUtilizationPanelResultQuery$data;
  variables: NodeGpuUtilizationPanelResultQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "id"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "options"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "timeRange"
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "id"
    },
    {
      "kind": "Variable",
      "name": "options",
      "variableName": "options"
    },
    {
      "kind": "Variable",
      "name": "timeRange",
      "variableName": "timeRange"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "status",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "QueryDefinitionMetricResult",
      "kind": "LinkedField",
      "name": "result",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "MetricLabelEntry",
          "kind": "LinkedField",
          "name": "metric",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "key",
              "storageKey": null
            },
            (v3/*: any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "QueryDefinitionMetricResultValue",
          "kind": "LinkedField",
          "name": "values",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "timestamp",
              "storageKey": null
            },
            (v3/*: any*/)
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "NodeGpuUtilizationPanelResultQuery",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "NodeGpuUtilizationPanelResultQuery",
    "selections": [
      (v4/*: any*/)
    ]
  },
  "params": {
    "cacheID": "c123d652bd12ac5d3303c9c79cc40588",
    "id": null,
    "metadata": {},
    "name": "NodeGpuUtilizationPanelResultQuery",
    "operationKind": "query",
    "text": "query NodeGpuUtilizationPanelResultQuery(\n  $id: ID!\n  $timeRange: QueryTimeRangeInput!\n  $options: ExecuteQueryDefinitionOptionsInput\n) {\n  prometheusQueryPresetResult(id: $id, timeRange: $timeRange, options: $options) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ddae7f4fb88fd74c75f45f95ebb077d2";

export default node;
