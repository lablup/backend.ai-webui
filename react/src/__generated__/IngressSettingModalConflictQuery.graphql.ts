/**
 * @generated SignedSource<<73b02578b8c1f0938761eba270e079d9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminIngressGatewayFilter = {
  executionEnvironmentId?: UUIDFilter | null | undefined;
  gatewayName?: StringFilter | null | undefined;
  ingressGatewayGroupId?: UUIDFilter | null | undefined;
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
export type IngressSettingModalConflictQuery$variables = {
  isCreate: boolean;
  sameCluster: AdminIngressGatewayFilter;
  sameGateway: AdminIngressGatewayFilter;
};
export type IngressSettingModalConflictQuery$data = {
  readonly sameCluster?: {
    readonly totalCount: number;
  };
  readonly sameGateway: {
    readonly items: ReadonlyArray<{
      readonly ingressGatewayGroup: {
        readonly name: string;
      } | null | undefined;
    }>;
  };
};
export type IngressSettingModalConflictQuery = {
  response: IngressSettingModalConflictQuery$data;
  variables: IngressSettingModalConflictQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isCreate"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sameCluster"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sameGateway"
},
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v4 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "sameGateway"
  },
  (v3/*: any*/)
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "condition": "isCreate",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": "sameCluster",
      "args": [
        {
          "kind": "Variable",
          "name": "filter",
          "variableName": "sameCluster"
        },
        (v3/*: any*/)
      ],
      "concreteType": "IngressGatewayPage",
      "kind": "LinkedField",
      "name": "adminIngressGateways",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ]
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressSettingModalConflictQuery",
    "selections": [
      {
        "alias": "sameGateway",
        "args": (v4/*: any*/),
        "concreteType": "IngressGatewayPage",
        "kind": "LinkedField",
        "name": "adminIngressGateways",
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
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGatewayGroup",
                "kind": "LinkedField",
                "name": "ingressGatewayGroup",
                "plural": false,
                "selections": [
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v6/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "IngressSettingModalConflictQuery",
    "selections": [
      {
        "alias": "sameGateway",
        "args": (v4/*: any*/),
        "concreteType": "IngressGatewayPage",
        "kind": "LinkedField",
        "name": "adminIngressGateways",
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
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGatewayGroup",
                "kind": "LinkedField",
                "name": "ingressGatewayGroup",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  (v7/*: any*/)
                ],
                "storageKey": null
              },
              (v7/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v6/*: any*/)
    ]
  },
  "params": {
    "cacheID": "a0864a3458d40ca938922ebbf385fc09",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalConflictQuery",
    "operationKind": "query",
    "text": "query IngressSettingModalConflictQuery(\n  $sameGateway: AdminIngressGatewayFilter!\n  $sameCluster: AdminIngressGatewayFilter!\n  $isCreate: Boolean!\n) {\n  sameGateway: adminIngressGateways(filter: $sameGateway, limit: 1) {\n    items {\n      ingressGatewayGroup {\n        name\n        id\n      }\n      id\n    }\n  }\n  sameCluster: adminIngressGateways(filter: $sameCluster, limit: 1) @include(if: $isCreate) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "9c254752affe27b48d2770c1506a10e6";

export default node;
