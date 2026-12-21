/**
 * @generated SignedSource<<05c1f2c5eceba9c641264c05f896927a>>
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
export type DeploymentMetricChartsResultQuery$variables = {
  kvCacheId: string;
  kvCacheOn: boolean;
  kvCacheWindow?: string | null | undefined;
  latencyId: string;
  latencyOn: boolean;
  latencyWindow?: string | null | undefined;
  options: ExecuteQueryDefinitionOptionsInput;
  runningId: string;
  runningOn: boolean;
  runningWindow?: string | null | undefined;
  successRateId: string;
  successRateOn: boolean;
  successRateWindow?: string | null | undefined;
  timeRange: QueryTimeRangeInput;
  waitingId: string;
  waitingOn: boolean;
  waitingWindow?: string | null | undefined;
};
export type DeploymentMetricChartsResultQuery$data = {
  readonly kvCache?: Result<{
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
  readonly latency?: Result<{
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
  readonly running?: Result<{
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
  readonly successRate?: Result<{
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
  readonly waiting?: Result<{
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
export type DeploymentMetricChartsResultQuery = {
  response: DeploymentMetricChartsResultQuery$data;
  variables: DeploymentMetricChartsResultQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "kvCacheId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "kvCacheOn"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "kvCacheWindow"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "latencyId"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "latencyOn"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "latencyWindow"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "options"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "runningId"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "runningOn"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "runningWindow"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "successRateId"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "successRateOn"
},
v12 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "successRateWindow"
},
v13 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "timeRange"
},
v14 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "waitingId"
},
v15 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "waitingOn"
},
v16 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "waitingWindow"
},
v17 = {
  "kind": "Variable",
  "name": "options",
  "variableName": "options"
},
v18 = {
  "kind": "Variable",
  "name": "timeRange",
  "variableName": "timeRange"
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v20 = [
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
          (v19/*: any*/)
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
          (v19/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v21 = {
  "alias": "kvCache",
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "kvCacheId"
    },
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "kind": "Variable",
      "name": "timeWindow",
      "variableName": "kvCacheWindow"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": (v20/*: any*/),
  "storageKey": null
},
v22 = {
  "alias": "running",
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "runningId"
    },
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "kind": "Variable",
      "name": "timeWindow",
      "variableName": "runningWindow"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": (v20/*: any*/),
  "storageKey": null
},
v23 = {
  "alias": "waiting",
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "waitingId"
    },
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "kind": "Variable",
      "name": "timeWindow",
      "variableName": "waitingWindow"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": (v20/*: any*/),
  "storageKey": null
},
v24 = {
  "alias": "successRate",
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "successRateId"
    },
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "kind": "Variable",
      "name": "timeWindow",
      "variableName": "successRateWindow"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": (v20/*: any*/),
  "storageKey": null
},
v25 = {
  "alias": "latency",
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "latencyId"
    },
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "kind": "Variable",
      "name": "timeWindow",
      "variableName": "latencyWindow"
    }
  ],
  "concreteType": "QueryDefinitionExecuteResult",
  "kind": "LinkedField",
  "name": "prometheusQueryPresetResult",
  "plural": false,
  "selections": (v20/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/),
      (v16/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentMetricChartsResultQuery",
    "selections": [
      {
        "condition": "kvCacheOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v21/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "runningOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v22/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "waitingOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v23/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "successRateOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v24/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "latencyOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v25/*: any*/),
            "to": "RESULT"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v13/*: any*/),
      (v6/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/),
      (v8/*: any*/),
      (v7/*: any*/),
      (v9/*: any*/),
      (v15/*: any*/),
      (v14/*: any*/),
      (v16/*: any*/),
      (v11/*: any*/),
      (v10/*: any*/),
      (v12/*: any*/),
      (v4/*: any*/),
      (v3/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentMetricChartsResultQuery",
    "selections": [
      {
        "condition": "kvCacheOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v21/*: any*/)
        ]
      },
      {
        "condition": "runningOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v22/*: any*/)
        ]
      },
      {
        "condition": "waitingOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v23/*: any*/)
        ]
      },
      {
        "condition": "successRateOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v24/*: any*/)
        ]
      },
      {
        "condition": "latencyOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v25/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "8be6921a7ce66a4436ee82691a63783d",
    "id": null,
    "metadata": {},
    "name": "DeploymentMetricChartsResultQuery",
    "operationKind": "query",
    "text": "query DeploymentMetricChartsResultQuery(\n  $timeRange: QueryTimeRangeInput!\n  $options: ExecuteQueryDefinitionOptionsInput!\n  $kvCacheOn: Boolean!\n  $kvCacheId: ID!\n  $kvCacheWindow: String\n  $runningOn: Boolean!\n  $runningId: ID!\n  $runningWindow: String\n  $waitingOn: Boolean!\n  $waitingId: ID!\n  $waitingWindow: String\n  $successRateOn: Boolean!\n  $successRateId: ID!\n  $successRateWindow: String\n  $latencyOn: Boolean!\n  $latencyId: ID!\n  $latencyWindow: String\n) {\n  kvCache: prometheusQueryPresetResult(id: $kvCacheId, timeRange: $timeRange, options: $options, timeWindow: $kvCacheWindow) @include(if: $kvCacheOn) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  running: prometheusQueryPresetResult(id: $runningId, timeRange: $timeRange, options: $options, timeWindow: $runningWindow) @include(if: $runningOn) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  waiting: prometheusQueryPresetResult(id: $waitingId, timeRange: $timeRange, options: $options, timeWindow: $waitingWindow) @include(if: $waitingOn) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  successRate: prometheusQueryPresetResult(id: $successRateId, timeRange: $timeRange, options: $options, timeWindow: $successRateWindow) @include(if: $successRateOn) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  latency: prometheusQueryPresetResult(id: $latencyId, timeRange: $timeRange, options: $options, timeWindow: $latencyWindow) @include(if: $latencyOn) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6d1827b800fec76e7da853af6699d5b0";

export default node;
