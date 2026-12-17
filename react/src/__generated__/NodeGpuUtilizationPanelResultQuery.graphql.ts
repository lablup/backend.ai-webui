/**
 * @generated SignedSource<<fe202ec4af38529eb09b9297160fbff6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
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
export type NodeGpuUtilizationPanelResultQuery$variables = {
  id: string;
  input?: ExecuteMetricPresetInput | null | undefined;
  scope: MetricPresetScope;
};
export type NodeGpuUtilizationPanelResultQuery$data = {
  readonly scopedMetricPresetResult: Result<{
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
      "kind": "ScalarField",
      "name": "status",
      "storageKey": null
    },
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
    "cacheID": "13f6de67aab278b1dc5d3d9344d64244",
    "id": null,
    "metadata": {},
    "name": "NodeGpuUtilizationPanelResultQuery",
    "operationKind": "query",
    "text": "query NodeGpuUtilizationPanelResultQuery(\n  $id: UUID!\n  $scope: MetricPresetScope!\n  $input: ExecuteMetricPresetInput\n) {\n  scopedMetricPresetResult(id: $id, scope: $scope, input: $input) {\n    status\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9e2b2ffbf58ae7c75f50b88be867fec7";

export default node;
