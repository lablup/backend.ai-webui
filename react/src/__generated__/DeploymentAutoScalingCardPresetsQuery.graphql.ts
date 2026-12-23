/**
 * @generated SignedSource<<5042211e86d69bb909578cb3a306ae19>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAutoScalingCardPresetsQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  skip: boolean;
};
export type DeploymentAutoScalingCardPresetsQuery$data = {
  readonly publicMetricPresets?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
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
    "name": "limit"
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
          },
          {
            "kind": "Variable",
            "name": "limit",
            "variableName": "limit"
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
    "cacheID": "aead975b5a28921fc88e8d20b010ce14",
    "id": null,
    "metadata": {},
    "name": "DeploymentAutoScalingCardPresetsQuery",
    "operationKind": "query",
    "text": "query DeploymentAutoScalingCardPresetsQuery(\n  $ids: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  publicMetricPresets(filter: {entityId: {in: $ids}}, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0547a38eb3d4a0514ba394c0d9142ffb";

export default node;
