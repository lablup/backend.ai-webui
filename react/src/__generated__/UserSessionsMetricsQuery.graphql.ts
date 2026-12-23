/**
 * @generated SignedSource<<cdb75511bfe8a80547f9dc064153a43f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type UserSessionsMetricsQuery$variables = {
  limit: number;
};
export type UserSessionsMetricsQuery$data = {
  readonly publicMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly metricName: string;
      readonly queryTemplate: string;
      readonly targetType: MetricPresetTargetType | null | undefined;
    }>;
  };
};
export type UserSessionsMetricsQuery = {
  response: UserSessionsMetricsQuery$data;
  variables: UserSessionsMetricsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "limit",
        "variableName": "limit"
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "rank": "ASC"
          }
        ]
      }
    ],
    "concreteType": "MetricPresetPage",
    "kind": "LinkedField",
    "name": "publicMetricPresets",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "MetricPreset",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "metricName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "targetType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "queryTemplate",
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
    "name": "UserSessionsMetricsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UserSessionsMetricsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "46eaf3ea300c0c15a6f0f4911bcd719a",
    "id": null,
    "metadata": {},
    "name": "UserSessionsMetricsQuery",
    "operationKind": "query",
    "text": "query UserSessionsMetricsQuery(\n  $limit: Int!\n) {\n  publicMetricPresets(orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      metricName\n      targetType\n      queryTemplate\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "68a91b717c76143575e80f5d29e00ba1";

export default node;
