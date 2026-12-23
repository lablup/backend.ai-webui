/**
 * @generated SignedSource<<cf26455ec584e314dff15b73050e4c3e>>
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
export type SessionUsageTrendQuery$variables = {
  hasQuery: boolean;
  input: SessionMetricQueryInput;
  scope: SessionMetricScope;
};
export type SessionUsageTrendQuery$data = {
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
  }, unknown>;
};
export type SessionUsageTrendQuery = {
  response: SessionUsageTrendQuery$data;
  variables: SessionUsageTrendQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasQuery"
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
            (v3/*: any*/)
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
    "name": "SessionUsageTrendQuery",
    "selections": [
      {
        "condition": "hasQuery",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v4/*: any*/),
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
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "SessionUsageTrendQuery",
    "selections": [
      {
        "condition": "hasQuery",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v4/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "90d5da5c1fcd0cba4ea39bd0b4def263",
    "id": null,
    "metadata": {},
    "name": "SessionUsageTrendQuery",
    "operationKind": "query",
    "text": "query SessionUsageTrendQuery(\n  $scope: SessionMetricScope!\n  $input: SessionMetricQueryInput!\n  $hasQuery: Boolean!\n) {\n  scopedSessionMetric(scope: $scope, input: $input) @include(if: $hasQuery) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c78845584a1bcc7436cabdc3df7c2f99";

export default node;
