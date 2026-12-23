/**
 * @generated SignedSource<<172cfeefdbff114b17f868c6d6c02cdb>>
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
    "cacheID": "609f6db4b225fb1ff84da1b2c2262529",
    "id": null,
    "metadata": {},
    "name": "PrometheusCategorySelectQuery",
    "operationKind": "query",
    "text": "query PrometheusCategorySelectQuery(\n  $limit: Int\n) {\n  adminMetricPresetCategories(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9bc330e94593231d02df44a5ec2e95eb";

export default node;
