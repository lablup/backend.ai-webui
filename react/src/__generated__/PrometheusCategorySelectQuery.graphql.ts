/**
 * @generated SignedSource<<4b7883695301d12144758a9e71135244>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PrometheusCategorySelectQuery$variables = {
  limit?: number | null | undefined;
};
export type PrometheusCategorySelectQuery$data = {
  readonly adminMetricPresetCategories: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type PrometheusCategorySelectQuery = {
  response: PrometheusCategorySelectQuery$data;
  variables: PrometheusCategorySelectQuery$variables;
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
            "name": "ASC"
          }
        ]
      }
    ],
    "concreteType": "MetricPresetCategoryPage",
    "kind": "LinkedField",
    "name": "adminMetricPresetCategories",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "MetricPresetCategory",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PrometheusCategorySelectQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PrometheusCategorySelectQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "11eb3f71fc06d805d7427e5ab92298c7",
    "id": null,
    "metadata": {},
    "name": "PrometheusCategorySelectQuery",
    "operationKind": "query",
    "text": "query PrometheusCategorySelectQuery(\n  $limit: Int\n) {\n  adminMetricPresetCategories(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b67be5d913cfbf1e78f7bd2cc92a698d";

export default node;
