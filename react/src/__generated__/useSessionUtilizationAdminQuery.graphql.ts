/**
 * @generated SignedSource<<98ee8c139a49df6b112f1b060bb12e37>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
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
export type useSessionUtilizationAdminQuery$variables = {
  id: string;
  input?: ExecuteMetricPresetInput | null | undefined;
};
export type useSessionUtilizationAdminQuery$data = {
  readonly adminMetricPresetResult: {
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
export type useSessionUtilizationAdminQuery = {
  response: useSessionUtilizationAdminQuery$data;
  variables: useSessionUtilizationAdminQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v2 = [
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
      }
    ],
    "concreteType": "MetricPresetResult",
    "kind": "LinkedField",
    "name": "adminMetricPresetResult",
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
              (v1/*: any*/)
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
              (v1/*: any*/)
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
    "name": "useSessionUtilizationAdminQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useSessionUtilizationAdminQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "b804fa98dfa775b81fee8f50d4e3813e",
    "id": null,
    "metadata": {},
    "name": "useSessionUtilizationAdminQuery",
    "operationKind": "query",
    "text": "query useSessionUtilizationAdminQuery(\n  $id: UUID!\n  $input: ExecuteMetricPresetInput\n) {\n  adminMetricPresetResult(id: $id, input: $input) {\n    result {\n      metric {\n        key\n        value\n      }\n      values {\n        value\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "88205e63ff1b51e6b89f630cd2b761c9";

export default node;
