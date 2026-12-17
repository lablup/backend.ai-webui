/**
 * @generated SignedSource<<1ed4acbf9762ddda8e1a1e58d06ea6d3>>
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
export type useSessionUtilizationScopedQuery$variables = {
  id: string;
  input?: ExecuteMetricPresetInput | null | undefined;
  scope: MetricPresetScope;
};
export type useSessionUtilizationScopedQuery$data = {
  readonly scopedMetricPresetResult: {
    readonly result: ReadonlyArray<{
      readonly metric: ReadonlyArray<{
        readonly key: string;
        readonly value: string;
      }>;
      readonly values: ReadonlyArray<{
        readonly value: string;
      }>;
    }>;
  };
};
export type useSessionUtilizationScopedQuery = {
  response: useSessionUtilizationScopedQuery$data;
  variables: useSessionUtilizationScopedQuery$variables;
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
    "name": "useSessionUtilizationScopedQuery",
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
    "name": "useSessionUtilizationScopedQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "870a90935f13d4945fafe674e05438a0",
    "id": null,
    "metadata": {},
    "name": "useSessionUtilizationScopedQuery",
    "operationKind": "query",
    "text": "query useSessionUtilizationScopedQuery(\n  $id: UUID!\n  $scope: MetricPresetScope!\n  $input: ExecuteMetricPresetInput\n) {\n  scopedMetricPresetResult(id: $id, scope: $scope, input: $input) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f2130f7a7189989466ea630d58dafafd";

export default node;
