/**
 * @generated SignedSource<<d01626b5b7f5ec908cd8d67bc2494d2f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAutoScalingCardPresetsQuery$variables = {
  ids: ReadonlyArray<string>;
  skip: boolean;
};
export type DeploymentAutoScalingCardPresetsQuery$data = {
  readonly publicMetricPresets?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type DeploymentAutoScalingCardPresetsQuery = {
  response: DeploymentAutoScalingCardPresetsQuery$data;
  variables: DeploymentAutoScalingCardPresetsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "fields": [
              {
                "fields": [
                  {
                    "kind": "Variable",
                    "name": "in",
                    "variableName": "ids"
                  }
                ],
                "kind": "ObjectValue",
                "name": "entityId"
              }
            ],
            "kind": "ObjectValue",
            "name": "filter"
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
                "name": "id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAutoScalingCardPresetsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAutoScalingCardPresetsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "3bf6df6ec1f24bdacc05b44130e1d908",
    "id": null,
    "metadata": {},
    "name": "DeploymentAutoScalingCardPresetsQuery",
    "operationKind": "query",
    "text": "query DeploymentAutoScalingCardPresetsQuery(\n  $ids: [UUID!]!\n  $skip: Boolean!\n) {\n  publicMetricPresets(filter: {entityId: {in: $ids}}) @skip(if: $skip) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "021c5f5afaaffc1e75841034c8cb4e96";

export default node;
