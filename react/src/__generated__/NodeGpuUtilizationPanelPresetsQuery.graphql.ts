/**
 * @generated SignedSource<<7f2456dfb74c7536026875d96329f41f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type NodeGpuUtilizationPanelPresetsQuery$variables = {
  limit: number;
};
export type NodeGpuUtilizationPanelPresetsQuery$data = {
  readonly publicMetricPresets: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly groupLabels: ReadonlyArray<string>;
      readonly metricName: string;
      readonly queryTemplate: string;
      readonly rank: number;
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
  "name": "queryTemplate",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "rank",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "groupLabels",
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
        "field": {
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
                (v5/*: any*/),
                (v6/*: any*/)
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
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
              (v5/*: any*/),
              (v6/*: any*/),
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
    "cacheID": "b1c322aa632cdc16aca57e1c63ce5805",
    "id": null,
    "metadata": {},
    "name": "NodeGpuUtilizationPanelPresetsQuery",
    "operationKind": "query",
    "text": "query NodeGpuUtilizationPanelPresetsQuery(\n  $limit: Int!\n) {\n  publicMetricPresets(orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      entityId\n      metricName\n      queryTemplate\n      rank\n      groupLabels\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "50f4e0da969d6b23cffbc0d1dd1df4e5";

export default node;
