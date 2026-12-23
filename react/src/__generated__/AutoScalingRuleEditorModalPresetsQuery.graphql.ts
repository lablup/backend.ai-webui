/**
 * @generated SignedSource<<d1772b18dfcdc63b5046c55a1463b543>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type AutoScalingRuleEditorModalPresetsQuery$variables = {
  hasSelected: boolean;
  limit: number;
  selectedId: string;
};
export type AutoScalingRuleEditorModalPresetsQuery$data = {
  readonly publicMetricPresets: {
    readonly items: ReadonlyArray<{
      readonly category: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly entityId: string;
      readonly name: string;
      readonly queryTemplate: string;
      readonly targetType: MetricPresetTargetType | null | undefined;
    }>;
  };
  readonly selectedPreset?: {
    readonly entityId: string;
    readonly name: string;
    readonly queryTemplate: string;
  } | null | undefined;
};
export type AutoScalingRuleEditorModalPresetsQuery = {
  response: AutoScalingRuleEditorModalPresetsQuery$data;
  variables: AutoScalingRuleEditorModalPresetsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasSelected"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "selectedId"
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "queryTemplate",
  "storageKey": null
},
v6 = [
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
          (v3/*: any*/),
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "targetType",
            "storageKey": null
          },
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "MetricPresetCategory",
            "kind": "LinkedField",
            "name": "category",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  {
    "condition": "hasSelected",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": "selectedPreset",
        "args": [
          {
            "kind": "Variable",
            "name": "id",
            "variableName": "selectedId"
          }
        ],
        "concreteType": "MetricPreset",
        "kind": "LinkedField",
        "name": "metricPreset",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/)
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
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AutoScalingRuleEditorModalPresetsQuery",
    "selections": (v6/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "AutoScalingRuleEditorModalPresetsQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "3c76a65e99e97a2adc64c48d443a0649",
    "id": null,
    "metadata": {},
    "name": "AutoScalingRuleEditorModalPresetsQuery",
    "operationKind": "query",
    "text": "query AutoScalingRuleEditorModalPresetsQuery(\n  $limit: Int!\n  $selectedId: UUID!\n  $hasSelected: Boolean!\n) {\n  publicMetricPresets(orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      entityId\n      name\n      targetType\n      queryTemplate\n      category {\n        entityId\n        name\n      }\n    }\n  }\n  selectedPreset: metricPreset(id: $selectedId) @include(if: $hasSelected) {\n    entityId\n    name\n    queryTemplate\n  }\n}\n"
  }
};
})();

(node as any).hash = "7981cd81f67dc3245a8f34fe605b530c";

export default node;
