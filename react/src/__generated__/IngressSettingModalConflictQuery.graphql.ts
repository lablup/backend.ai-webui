/**
 * @generated SignedSource<<ab14654fbc512f8bbaf5064fa8de4297>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminIngressFilter = {
  executionEnvironmentId?: UUIDFilter | null | undefined;
  gatewayName?: StringFilter | null | undefined;
  ingressGroupId?: UUIDFilter | null | undefined;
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
  sameCluster: AdminIngressFilter;
  sameGateway: AdminIngressFilter;
};
export type IngressSettingModalConflictQuery$data = {
  readonly sameCluster?: {
    readonly totalCount: number;
  };
  readonly sameGateway: {
    readonly items: ReadonlyArray<{
      readonly ingressGroup: {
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
      "concreteType": "IngressPage",
      "kind": "LinkedField",
      "name": "adminIngresses",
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
        "concreteType": "IngressPage",
        "kind": "LinkedField",
        "name": "adminIngresses",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Ingress",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGroup",
                "kind": "LinkedField",
                "name": "ingressGroup",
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
        "concreteType": "IngressPage",
        "kind": "LinkedField",
        "name": "adminIngresses",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Ingress",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGroup",
                "kind": "LinkedField",
                "name": "ingressGroup",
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
    "cacheID": "d5017f253c1837ababead78520d1fb1a",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalConflictQuery",
    "operationKind": "query",
    "text": "query IngressSettingModalConflictQuery(\n  $sameGateway: AdminIngressFilter!\n  $sameCluster: AdminIngressFilter!\n  $isCreate: Boolean!\n) {\n  sameGateway: adminIngresses(filter: $sameGateway, limit: 1) {\n    items {\n      ingressGroup {\n        name\n        id\n      }\n      id\n    }\n  }\n  sameCluster: adminIngresses(filter: $sameCluster, limit: 1) @include(if: $isCreate) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "ece2bba85c4a4e1089977487eddab3ec";

export default node;
