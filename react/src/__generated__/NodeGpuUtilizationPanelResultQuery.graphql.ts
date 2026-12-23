/**
 * @generated SignedSource<<9dc7de2f83c9e2874d66c36de14779bf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type SessionMetricScope = {
  agentId?: string | null | undefined;
  deploymentId?: string | null | undefined;
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  resourceGroupId?: string | null | undefined;
  sessionId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type AgentMetricScope = {
  agentId?: string | null | undefined;
  resourceGroupId?: string | null | undefined;
};
export type SessionMetricQueryInput = {
  dataSourceId?: string | null | undefined;
  query: string;
  time?: string | null | undefined;
  timeRange?: SessionMetricTimeRangeInput | null | undefined;
};
export type SessionMetricTimeRangeInput = {
  end: string;
  start: string;
  step: string;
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
export type NodeGpuUtilizationPanelResultQuery$variables = {
  agentInput: AgentMetricQueryInput;
  agentScope: AgentMetricScope;
  input: SessionMetricQueryInput;
  isAgent: boolean;
  scope: SessionMetricScope;
};
export type NodeGpuUtilizationPanelResultQuery$data = {
  readonly scopedAgentMetric?: Result<{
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
  }, unknown>;
  readonly scopedSessionMetric?: Result<{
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
  }, unknown>;
};
export type NodeGpuUtilizationPanelResultQuery = {
  response: NodeGpuUtilizationPanelResultQuery$data;
  variables: NodeGpuUtilizationPanelResultQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "agentInput"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "agentScope"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isAgent"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v7 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "key",
    "storageKey": null
  },
  (v6/*: any*/)
],
v8 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "timestamp",
    "storageKey": null
  },
  (v6/*: any*/)
],
v9 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "input",
      "variableName": "input"
    },
    {
      "kind": "Variable",
      "name": "scope",
      "variableName": "scope"
    }
  ],
  "concreteType": "SessionMetricResult",
  "kind": "LinkedField",
  "name": "scopedSessionMetric",
  "plural": false,
  "selections": [
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "SessionMetricSeries",
      "kind": "LinkedField",
      "name": "result",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionMetricLabel",
          "kind": "LinkedField",
          "name": "metric",
          "plural": true,
          "selections": (v7/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionMetricValue",
          "kind": "LinkedField",
          "name": "values",
          "plural": true,
          "selections": (v8/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "input",
      "variableName": "agentInput"
    },
    {
      "kind": "Variable",
      "name": "scope",
      "variableName": "agentScope"
    }
  ],
  "concreteType": "AgentMetricResult",
  "kind": "LinkedField",
  "name": "scopedAgentMetric",
  "plural": false,
  "selections": [
    (v5/*: any*/),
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
          "concreteType": "AgentMetricLabel",
          "kind": "LinkedField",
          "name": "metric",
          "plural": true,
          "selections": (v7/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "AgentMetricValue",
          "kind": "LinkedField",
          "name": "values",
          "plural": true,
          "selections": (v8/*: any*/),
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
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "NodeGpuUtilizationPanelResultQuery",
    "selections": [
      {
        "condition": "isAgent",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v9/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "isAgent",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v10/*: any*/),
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
      (v4/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "NodeGpuUtilizationPanelResultQuery",
    "selections": [
      {
        "condition": "isAgent",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          (v9/*: any*/)
        ]
      },
      {
        "condition": "isAgent",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v10/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "d4803df2a7677ec997aa2736450e6fcd",
    "id": null,
    "metadata": {},
    "name": "NodeGpuUtilizationPanelResultQuery",
    "operationKind": "query",
    "text": "query NodeGpuUtilizationPanelResultQuery(\n  $scope: SessionMetricScope!\n  $agentScope: AgentMetricScope!\n  $input: SessionMetricQueryInput!\n  $agentInput: AgentMetricQueryInput!\n  $isAgent: Boolean!\n) {\n  scopedSessionMetric(scope: $scope, input: $input) @skip(if: $isAgent) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  scopedAgentMetric(scope: $agentScope, input: $agentInput) @include(if: $isAgent) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2d7304f52e7f4df90dc3325440545fbc";

export default node;
