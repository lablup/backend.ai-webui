/**
 * @generated SignedSource<<85b6c47bdbf6a3ec27b1e0596f9d690f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetScope = {
  agentId?: string | null | undefined;
  deploymentId?: string | null | undefined;
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  resourceGroupId?: string | null | undefined;
  sessionId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type ExecuteMetricPresetInput = {
  filterLabels?: ReadonlyArray<MetricPresetLabelInput> | null | undefined;
  groupLabels?: ReadonlyArray<string> | null | undefined;
  timeRange?: MetricPresetTimeRangeInput | null | undefined;
  timeWindow?: string | null | undefined;
};
export type MetricPresetTimeRangeInput = {
  end: string;
  start: string;
  step: string;
};
export type MetricPresetLabelInput = {
  key: string;
  value: string;
};
export type SessionMetricGraphQuery$variables = {
  id: string;
  input?: ExecuteMetricPresetInput | null | undefined;
  scope: MetricPresetScope;
};
export type SessionMetricGraphQuery$data = {
  readonly scopedMetricPresetResult: {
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
  };
};
export type SessionMetricGraphQuery = {
  response: SessionMetricGraphQuery$data;
  variables: SessionMetricGraphQuery$variables;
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
  "name": "input"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v4 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      },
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
    "concreteType": "MetricPresetResult",
    "kind": "LinkedField",
    "name": "scopedMetricPresetResult",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "MetricPresetSeries",
        "kind": "LinkedField",
        "name": "result",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPresetLabel",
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
            "concreteType": "MetricPresetValue",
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
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionMetricGraphQuery",
    "selections": (v4/*: any*/),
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
    "name": "SessionMetricGraphQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "8fd1a507c1920cbe48e686639877dab8",
    "id": null,
    "metadata": {},
    "name": "SessionMetricGraphQuery",
    "operationKind": "query",
    "text": "query SessionMetricGraphQuery(\n  $id: UUID!\n  $scope: MetricPresetScope!\n  $input: ExecuteMetricPresetInput\n) {\n  scopedMetricPresetResult(id: $id, scope: $scope, input: $input) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2b294d52621fa08a438cc39dc493b292";

export default node;
