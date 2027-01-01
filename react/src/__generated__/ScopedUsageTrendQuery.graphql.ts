/**
 * @generated SignedSource<<00978f67a4c5d12adcd34d368f984936>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionMetricScope = {
  agentId?: string | null | undefined;
  deploymentId?: string | null | undefined;
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  resourceGroupId?: string | null | undefined;
  sessionId?: string | null | undefined;
  userId?: string | null | undefined;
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
export type ScopedUsageTrendQuery$variables = {
  input: SessionMetricQueryInput;
  scope: SessionMetricScope;
};
export type ScopedUsageTrendQuery$data = {
  readonly scopedSessionMetric: {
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
export type ScopedUsageTrendQuery = {
  response: ScopedUsageTrendQuery$data;
  variables: ScopedUsageTrendQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v3 = [
  {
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
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "key",
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionMetricValue",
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
              (v2/*: any*/)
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
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ScopedUsageTrendQuery",
    "selections": (v3/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "ScopedUsageTrendQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "7dc6b1ea36e1ac4a43d4bd1edbf3b2f0",
    "id": null,
    "metadata": {},
    "name": "ScopedUsageTrendQuery",
    "operationKind": "query",
    "text": "query ScopedUsageTrendQuery(\n  $scope: SessionMetricScope!\n  $input: SessionMetricQueryInput!\n) {\n  scopedSessionMetric(scope: $scope, input: $input) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "1c017b2de2c9e8055bc003027705bff3";

export default node;
