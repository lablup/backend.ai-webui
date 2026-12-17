/**
 * @generated SignedSource<<8f49776982de86716abe4a01d537859b>>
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
      readonly entityId: string;
      readonly metricName: string;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "metricName",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetType",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "UserSessionsMetricsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UserSessionsMetricsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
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
  "params": {
    "cacheID": "6e56cddd6efcd1f6ca096840333dc070",
    "id": null,
    "metadata": {},
    "name": "UserSessionsMetricsQuery",
    "operationKind": "query",
    "text": "query UserSessionsMetricsQuery(\n  $limit: Int!\n) {\n  publicMetricPresets(orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      entityId\n      metricName\n      targetType\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "764603a3a504be031d5afbb96ec8ae9b";

export default node;
