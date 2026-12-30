/**
 * @generated SignedSource<<de15b7731cd14b385fc9406c7877a698>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressAuthState = "APPLIED" | "FAILED" | "PENDING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type IngressOrderBy = {
  createdAt?: OrderDirection | null | undefined;
};
export type IngressGroupIngressListQuery$variables = {
  id: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressOrderBy> | null | undefined;
};
export type IngressGroupIngressListQuery$data = {
  readonly ingressGroup: {
    readonly ingresses: {
      readonly items: ReadonlyArray<{
        readonly authFailureReason: string | null | undefined;
        readonly authState: IngressAuthState | null | undefined;
        readonly executionEnvironment: {
          readonly name: string;
        } | null | undefined;
        readonly executionEnvironmentId: string;
        readonly gateway: {
          readonly name: string;
          readonly namespace: string;
        } | null | undefined;
        readonly id: string;
        readonly kind: string;
        readonly " $fragmentSpreads": FragmentRefs<"IngressDeleteModalFragment" | "IngressSettingModalFragment">;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGroupIngressListQuery = {
  response: IngressGroupIngressListQuery$data;
  variables: IngressGroupIngressListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "orderBy"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = [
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
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "executionEnvironmentId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "kind",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "namespace",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "concreteType": "IngressGateway",
  "kind": "LinkedField",
  "name": "gateway",
  "plural": false,
  "selections": [
    (v7/*: any*/),
    (v8/*: any*/)
  ],
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "authState",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "authFailureReason",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGroupIngressListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Ingress",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v11/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ExecutionEnvironment",
                    "kind": "LinkedField",
                    "name": "executionEnvironment",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "IngressSettingModalFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "IngressDeleteModalFragment"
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
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupIngressListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Ingress",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v11/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ExecutionEnvironment",
                    "kind": "LinkedField",
                    "name": "executionEnvironment",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      (v4/*: any*/),
                      (v7/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "entityId",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "647bec9dd80cacfcb0e70a1112986e51",
    "id": null,
    "metadata": {},
    "name": "IngressGroupIngressListQuery",
    "operationKind": "query",
    "text": "query IngressGroupIngressListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [IngressOrderBy!]\n) {\n  ingressGroup(id: $id) {\n    ingresses(limit: $limit, offset: $offset, orderBy: $orderBy) {\n      totalCount\n      items {\n        id\n        executionEnvironmentId\n        kind\n        gateway {\n          namespace\n          name\n        }\n        authState\n        authFailureReason\n        executionEnvironment {\n          name\n          id\n        }\n        ...IngressSettingModalFragment\n        ...IngressDeleteModalFragment\n      }\n    }\n    id\n  }\n}\n\nfragment IngressDeleteModalFragment on Ingress {\n  entityId\n  gateway {\n    name\n  }\n}\n\nfragment IngressSettingModalFragment on Ingress {\n  entityId\n  executionEnvironmentId\n  gateway {\n    namespace\n    name\n  }\n  executionEnvironment {\n    name\n    namespace\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "76bfd791fae6adc1caa6709b6559f3ff";

export default node;
