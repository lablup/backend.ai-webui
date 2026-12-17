/**
 * @generated SignedSource<<ccf6cd88b4b2a5a9dfa64adf7949c8ca>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PrometheusQueryTemplatePreviewQuery$variables = {
  queryTemplate: string;
};
export type PrometheusQueryTemplatePreviewQuery$data = {
  readonly adminMetricPresetPreview: {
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
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "queryTemplate"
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
            "name": "queryTemplate",
            "variableName": "queryTemplate"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "MetricPresetResult",
    "kind": "LinkedField",
    "name": "adminMetricPresetPreview",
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
    "name": "PrometheusQueryTemplatePreviewQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PrometheusQueryTemplatePreviewQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f877e5e747a3035a082500e2a56781c3",
    "id": null,
    "metadata": {},
    "name": "PrometheusQueryTemplatePreviewQuery",
    "operationKind": "query",
    "text": "query PrometheusQueryTemplatePreviewQuery(\n  $queryTemplate: String!\n) {\n  adminMetricPresetPreview(input: {queryTemplate: $queryTemplate}) {\n    status\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "28f632c8be86d7247daf487a3365b59a";

export default node;
