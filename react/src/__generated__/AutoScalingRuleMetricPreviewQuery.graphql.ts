/**
 * @generated SignedSource<<702586be1fe2c88f09f4e575b9a6a98a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AutoScalingRuleMetricPreviewQuery$variables = {
  deploymentId: string;
  query: string;
};
export type AutoScalingRuleMetricPreviewQuery$data = {
  readonly scopedSessionMetric: {
    readonly result: ReadonlyArray<{
      readonly values: ReadonlyArray<{
        readonly timestamp: number;
        readonly value: string;
      }>;
    }>;
    readonly status: string;
  };
};
export type AutoScalingRuleMetricPreviewQuery = {
  response: AutoScalingRuleMetricPreviewQuery$data;
  variables: AutoScalingRuleMetricPreviewQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "query"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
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
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "deploymentId",
            "variableName": "deploymentId"
          }
        ],
        "kind": "ObjectValue",
        "name": "scope"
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
        "kind": "ScalarField",
        "name": "status",
        "storageKey": null
      },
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
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AutoScalingRuleMetricPreviewQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AutoScalingRuleMetricPreviewQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "39dc090e13c1cc73abc3be52c63107f2",
    "id": null,
    "metadata": {},
    "name": "AutoScalingRuleMetricPreviewQuery",
    "operationKind": "query",
    "text": "query AutoScalingRuleMetricPreviewQuery(\n  $deploymentId: UUID!\n  $query: String!\n) {\n  scopedSessionMetric(scope: {deploymentId: $deploymentId}, input: {query: $query}) {\n    status\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ccc756e528fbcb4896957531a99b3741";

export default node;
