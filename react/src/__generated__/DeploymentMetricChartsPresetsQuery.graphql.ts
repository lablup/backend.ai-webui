/**
 * @generated SignedSource<<d7c15238a86d043dfc49d1bf20c49e48>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type DeploymentMetricChartsPresetsQuery$variables = {
  limit: number;
};
export type DeploymentMetricChartsPresetsQuery$data = {
  readonly prometheusQueryPresets: Result<{
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly entityId: string;
        readonly metricName: string;
        readonly options: {
          readonly filterLabels: ReadonlyArray<string>;
        };
        readonly queryTemplate: string;
        readonly rank: number;
        readonly timeWindow: string | null | undefined;
      };
    }>;
  } | null | undefined, unknown>;
};
export type DeploymentMetricChartsPresetsQuery = {
  response: DeploymentMetricChartsPresetsQuery$data;
  variables: DeploymentMetricChartsPresetsQuery$variables;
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
  "name": "rank",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "metricName",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "queryTemplate",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "timeWindow",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "QueryDefinitionOptions",
  "kind": "LinkedField",
  "name": "options",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "filterLabels",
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
    "name": "DeploymentMetricChartsPresetsQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "QueryDefinitionConnection",
          "kind": "LinkedField",
          "name": "prometheusQueryPresets",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "QueryDefinitionEdge",
              "kind": "LinkedField",
              "name": "edges",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "QueryDefinition",
                  "kind": "LinkedField",
                  "name": "node",
                  "plural": false,
                  "selections": [
                    (v2/*: any*/),
                    (v3/*: any*/),
                    (v4/*: any*/),
                    (v5/*: any*/),
                    (v6/*: any*/),
                    (v7/*: any*/)
                  ],
                  "storageKey": null
                }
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
    "name": "DeploymentMetricChartsPresetsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "QueryDefinitionConnection",
        "kind": "LinkedField",
        "name": "prometheusQueryPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "QueryDefinitionEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "QueryDefinition",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v3/*: any*/),
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e212f7b9e565d55c41d3348248186c24",
    "id": null,
    "metadata": {},
    "name": "DeploymentMetricChartsPresetsQuery",
    "operationKind": "query",
    "text": "query DeploymentMetricChartsPresetsQuery(\n  $limit: Int!\n) {\n  prometheusQueryPresets(limit: $limit) {\n    edges {\n      node {\n        entityId\n        rank\n        metricName\n        queryTemplate\n        timeWindow\n        options {\n          filterLabels\n        }\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dac4d79a7ed9774fc44e074550941fc9";

export default node;
