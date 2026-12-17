/**
 * @generated SignedSource<<00502de159ae6f9c04374115e6be4de9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AutoScalingRuleMetricPreviewQuery$variables = {
  deploymentId: string;
  presetId: string;
};
export type AutoScalingRuleMetricPreviewQuery$data = {
  readonly scopedMetricPresetResult: {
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
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "presetId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "presetId"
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AutoScalingRuleMetricPreviewQuery",
    "selections": (v2/*: any*/),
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
    "name": "AutoScalingRuleMetricPreviewQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "6aa7b6c254dae8c41ee06504187ebc51",
    "id": null,
    "metadata": {},
    "name": "AutoScalingRuleMetricPreviewQuery",
    "operationKind": "query",
    "text": "query AutoScalingRuleMetricPreviewQuery(\n  $presetId: UUID!\n  $deploymentId: UUID!\n) {\n  scopedMetricPresetResult(id: $presetId, scope: {deploymentId: $deploymentId}) {\n    status\n    result {\n      values {\n        timestamp\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fe34f49809918749d239a892d74eccc4";

export default node;
