/**
 * @generated SignedSource<<aae477a7e329b81b26be7f0acbf26a0b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type NodeGpuUtilizationPanelPresetsQuery$variables = {
  limit: number;
};
export type NodeGpuUtilizationPanelPresetsQuery$data = {
  readonly publicMetricPresets: Result<{
    readonly items: ReadonlyArray<{
      readonly groupLabels: ReadonlyArray<string>;
      readonly metricName: string;
      readonly queryTemplate: string;
      readonly rank: number;
      readonly targetType: MetricPresetTargetType | null | undefined;
      readonly timeWindow: string | null | undefined;
    }>;
  }, unknown>;
};
export type NodeGpuUtilizationPanelPresetsQuery = {
  response: NodeGpuUtilizationPanelPresetsQuery$data;
  variables: NodeGpuUtilizationPanelPresetsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = {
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
          "name": "queryTemplate",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "timeWindow",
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
          "name": "rank",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "groupLabels",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "NodeGpuUtilizationPanelPresetsQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "NodeGpuUtilizationPanelPresetsQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "d327dacdece2cb8a0124e4d7be830452",
    "id": null,
    "metadata": {},
    "name": "NodeGpuUtilizationPanelPresetsQuery",
    "operationKind": "query",
    "text": "query NodeGpuUtilizationPanelPresetsQuery(\n  $limit: Int!\n) {\n  publicMetricPresets(orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      metricName\n      queryTemplate\n      timeWindow\n      targetType\n      rank\n      groupLabels\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "eedaa2c3bd79e6079c54dde73ef1c78b";

export default node;
