/**
 * @generated SignedSource<<1e8ea3c0f9683735a8fb8cc681fa9925>>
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
export type useSessionUtilizationScopedQuery$variables = {
  input: SessionMetricQueryInput;
  scope: SessionMetricScope;
};
export type useSessionUtilizationScopedQuery$data = {
  readonly scopedSessionMetric: {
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
    "name": "useSessionUtilizationScopedQuery",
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
    "name": "useSessionUtilizationScopedQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "91716403f231d6f78b974c4411d9f136",
    "id": null,
    "metadata": {},
    "name": "useSessionUtilizationScopedQuery",
    "operationKind": "query",
    "text": "query useSessionUtilizationScopedQuery(\n  $scope: SessionMetricScope!\n  $input: SessionMetricQueryInput!\n) {\n  scopedSessionMetric(scope: $scope, input: $input) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "546f83342ee94f3470a80cce05865977";

export default node;
