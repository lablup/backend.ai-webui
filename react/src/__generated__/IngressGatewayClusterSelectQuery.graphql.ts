/**
 * @generated SignedSource<<111120c49086986e7b4a2e4ea8bce057>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminExecutionEnvironmentFilter = {
  AND?: ReadonlyArray<AdminExecutionEnvironmentFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminExecutionEnvironmentFilter> | null | undefined;
  OR?: ReadonlyArray<AdminExecutionEnvironmentFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  kind?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  namespace?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGatewayClusterSelectQuery$variables = {
  filter?: AdminExecutionEnvironmentFilter | null | undefined;
  ingressGatewayGroupId: string;
  ingressGatewayLimit: number;
  limit: number;
  offset: number;
};
export type IngressGatewayClusterSelectQuery$data = {
  readonly adminExecutionEnvironments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly namespace: string | null | undefined;
    }>;
    readonly totalCount: number;
  };
  readonly ingressGatewayGroup: {
    readonly ingressGateways: {
      readonly items: ReadonlyArray<{
        readonly executionEnvironmentId: string;
      }>;
    };
  } | null | undefined;
};
export type IngressGatewayClusterSelectQuery = {
  response: IngressGatewayClusterSelectQuery$data;
  variables: IngressGatewayClusterSelectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ingressGatewayGroupId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ingressGatewayLimit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "filter"
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Variable",
      "name": "offset",
      "variableName": "offset"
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
  "concreteType": "ExecutionEnvironmentPage",
  "kind": "LinkedField",
  "name": "adminExecutionEnvironments",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ExecutionEnvironment",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v5/*: any*/),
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "namespace",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v7 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "ingressGatewayGroupId"
  }
],
v8 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "ingressGatewayLimit"
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "executionEnvironmentId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayClusterSelectQuery",
    "selections": [
      (v6/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "IngressGatewayPage",
            "kind": "LinkedField",
            "name": "ingressGateways",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGateway",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v9/*: any*/)
                ],
                "storageKey": null
              }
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
    "argumentDefinitions": [
      (v3/*: any*/),
      (v4/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "IngressGatewayClusterSelectQuery",
    "selections": [
      (v6/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "IngressGatewayPage",
            "kind": "LinkedField",
            "name": "ingressGateways",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGateway",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v9/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f8e70263801e9ff07efbb918c0727471",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayClusterSelectQuery",
    "operationKind": "query",
    "text": "query IngressGatewayClusterSelectQuery(\n  $limit: Int!\n  $offset: Int!\n  $filter: AdminExecutionEnvironmentFilter\n  $ingressGatewayGroupId: UUID!\n  $ingressGatewayLimit: Int!\n) {\n  adminExecutionEnvironments(limit: $limit, offset: $offset, filter: $filter, orderBy: [{name: ASC}]) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      namespace\n    }\n  }\n  ingressGatewayGroup(id: $ingressGatewayGroupId) {\n    ingressGateways(limit: $ingressGatewayLimit) {\n      items {\n        executionEnvironmentId\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "f37a9c7a5b9dac8129a3aa6ad91dd9b3";

export default node;
