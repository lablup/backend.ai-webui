/**
 * @generated SignedSource<<a260829cbecbdb21e5a06ffcd31a4515>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentMetricScope = {
  agentId?: string | null | undefined;
  resourceGroupId?: string | null | undefined;
};
export type AgentMetricQueryInput = {
  dataSourceId?: string | null | undefined;
  query: string;
  time?: string | null | undefined;
  timeRange?: AgentMetricTimeRangeInput | null | undefined;
};
export type AgentMetricTimeRangeInput = {
  end: string;
  start: string;
  step: string;
};
export type ScopedNodeUsageTrendQuery$variables = {
  cpuInput: AgentMetricQueryInput;
  hasCpu: boolean;
  hasMemory: boolean;
  memoryInput: AgentMetricQueryInput;
  scope: AgentMetricScope;
};
export type ScopedNodeUsageTrendQuery$data = {
  readonly cpu?: {
    readonly result: ReadonlyArray<{
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
  };
  readonly memory?: {
    readonly result: ReadonlyArray<{
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
  };
};
export type ScopedNodeUsageTrendQuery = {
  response: ScopedNodeUsageTrendQuery$data;
  variables: ScopedNodeUsageTrendQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "cpuInput"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasCpu"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasMemory"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "memoryInput"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v6 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "AgentMetricSeries",
    "kind": "LinkedField",
    "name": "result",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "AgentMetricValue",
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "value",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v7 = [
  {
    "condition": "hasCpu",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": "cpu",
        "args": [
          {
            "kind": "Variable",
            "name": "input",
            "variableName": "cpuInput"
          },
          (v5/*: any*/)
        ],
        "concreteType": "AgentMetricResult",
        "kind": "LinkedField",
        "name": "scopedAgentMetric",
        "plural": false,
        "selections": (v6/*: any*/),
        "storageKey": null
      }
    ]
  },
  {
    "condition": "hasMemory",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": "memory",
        "args": [
          {
            "kind": "Variable",
            "name": "input",
            "variableName": "memoryInput"
          },
          (v5/*: any*/)
        ],
        "concreteType": "AgentMetricResult",
        "kind": "LinkedField",
        "name": "scopedAgentMetric",
        "plural": false,
        "selections": (v6/*: any*/),
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ScopedNodeUsageTrendQuery",
    "selections": (v7/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ScopedNodeUsageTrendQuery",
    "selections": (v7/*: any*/)
  },
  "params": {
    "cacheID": "74b9243b3ce58820e9f3345e43ee1222",
    "id": null,
    "metadata": {},
    "name": "ScopedNodeUsageTrendQuery",
    "operationKind": "query",
    "text": "query ScopedNodeUsageTrendQuery(\n  $scope: AgentMetricScope!\n  $cpuInput: AgentMetricQueryInput!\n  $memoryInput: AgentMetricQueryInput!\n  $hasCpu: Boolean!\n  $hasMemory: Boolean!\n) {\n  cpu: scopedAgentMetric(scope: $scope, input: $cpuInput) @include(if: $hasCpu) {\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  memory: scopedAgentMetric(scope: $scope, input: $memoryInput) @include(if: $hasMemory) {\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b78ef76023e1938f191e8452b14b75e0";

export default node;
