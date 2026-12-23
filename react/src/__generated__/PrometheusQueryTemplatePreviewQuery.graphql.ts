/**
 * @generated SignedSource<<fa2fae5bd1f649ab878f182116578588>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PrometheusQueryTemplatePreviewQuery$variables = {
  isNodeMetric: boolean;
  query: string;
};
export type PrometheusQueryTemplatePreviewQuery$data = {
  readonly adminAgentMetric?: {
    readonly result: ReadonlyArray<{
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
    readonly status: string;
  };
  readonly adminSessionMetric?: {
    readonly result: ReadonlyArray<{
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
    readonly status: string;
  };
};
export type PrometheusQueryTemplatePreviewQuery = {
  response: PrometheusQueryTemplatePreviewQuery$data;
  variables: PrometheusQueryTemplatePreviewQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isNodeMetric"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "query"
},
v2 = [
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "query",
        "variableName": "query"
      }
    ],
    "kind": "ObjectValue",
    "name": "input"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v4 = [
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
v5 = [
  {
    "condition": "isNodeMetric",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "SessionMetricResult",
        "kind": "LinkedField",
        "name": "adminSessionMetric",
        "plural": false,
        "selections": [
          (v3/*: any*/),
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
                "concreteType": "SessionMetricValue",
                "kind": "LinkedField",
                "name": "values",
                "plural": true,
                "selections": (v4/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  {
    "condition": "isNodeMetric",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "AgentMetricResult",
        "kind": "LinkedField",
        "name": "adminAgentMetric",
        "plural": false,
        "selections": [
          (v3/*: any*/),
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
                "selections": (v4/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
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
    "name": "PrometheusQueryTemplatePreviewQuery",
    "selections": (v5/*: any*/),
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
    "name": "PrometheusQueryTemplatePreviewQuery",
    "selections": (v5/*: any*/)
  },
  "params": {
    "cacheID": "9f1b4eff3b2bc4c692f9807ec0c41bcc",
    "id": null,
    "metadata": {},
    "name": "PrometheusQueryTemplatePreviewQuery",
    "operationKind": "query",
    "text": "query PrometheusQueryTemplatePreviewQuery(\n  $query: String!\n  $isNodeMetric: Boolean!\n) {\n  adminSessionMetric(input: {query: $query}) @skip(if: $isNodeMetric) {\n    status\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n  adminAgentMetric(input: {query: $query}) @include(if: $isNodeMetric) {\n    status\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "70b48973e2ffb7c08699184f1a68e511";

export default node;
