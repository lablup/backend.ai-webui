/**
 * @generated SignedSource<<fea9d4a4414b950357b6c941baf318a2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type IngressAccessTokenFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  expiresAt?: DateTimeFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  hasUser?: boolean | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressAccessTokenOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  expiresAt?: OrderDirection | null | undefined;
};
export type AppAddressTokenTableQuery$variables = {
  filter?: IngressAccessTokenFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressAccessTokenOrderBy> | null | undefined;
  projectId: string;
};
export type AppAddressTokenTableQuery$data = {
  readonly project: Result<{
    readonly ingressAccessTokens: {
      readonly items: ReadonlyArray<{
        readonly createdAt: string;
        readonly expiresAt: string | null | undefined;
        readonly fieldId: string;
        readonly ingress: {
          readonly appName: string | null | undefined;
          readonly frontends: ReadonlyArray<{
            readonly fieldId: string;
            readonly state: IngressFrontendState;
            readonly url: string | null | undefined;
          }>;
          readonly targetEntityId: string;
          readonly targetEntityType: string;
          readonly targetPort: number | null | undefined;
        } | null | undefined;
        readonly ingressId: string;
        readonly userId: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined, unknown>;
};
export type AppAddressTokenTableQuery = {
  response: AppAddressTokenTableQuery$data;
  variables: AppAddressTokenTableQuery$variables;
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
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v6 = [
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
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressId",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "expiresAt",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetEntityType",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetEntityId",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "appName",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetPort",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "concreteType": "IngressFrontend",
  "kind": "LinkedField",
  "name": "frontends",
  "plural": true,
  "selections": [
    (v8/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "url",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v18 = {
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
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressTokenTableQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v5/*: any*/),
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": (v6/*: any*/),
              "concreteType": "IngressAccessTokenPage",
              "kind": "LinkedField",
              "name": "ingressAccessTokens",
              "plural": false,
              "selections": [
                (v7/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "IngressAccessToken",
                  "kind": "LinkedField",
                  "name": "items",
                  "plural": true,
                  "selections": [
                    (v8/*: any*/),
                    (v9/*: any*/),
                    (v10/*: any*/),
                    (v11/*: any*/),
                    (v12/*: any*/),
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "Ingress",
                      "kind": "LinkedField",
                      "name": "ingress",
                      "plural": false,
                      "selections": [
                        (v13/*: any*/),
                        (v14/*: any*/),
                        (v15/*: any*/),
                        (v16/*: any*/),
                        (v17/*: any*/)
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
    "argumentDefinitions": [
      (v4/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressTokenTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "IngressAccessTokenPage",
            "kind": "LinkedField",
            "name": "ingressAccessTokens",
            "plural": false,
            "selections": [
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressAccessToken",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v12/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Ingress",
                    "kind": "LinkedField",
                    "name": "ingress",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      (v14/*: any*/),
                      (v15/*: any*/),
                      (v16/*: any*/),
                      (v17/*: any*/),
                      (v18/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v18/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "5bfa0dc8ffd52b45095d9c8556e68edd",
    "id": null,
    "metadata": {},
    "name": "AppAddressTokenTableQuery",
    "operationKind": "query",
    "text": "query AppAddressTokenTableQuery(\n  $projectId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $filter: IngressAccessTokenFilter\n  $orderBy: [IngressAccessTokenOrderBy!]\n) {\n  project(id: $projectId) {\n    ingressAccessTokens(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        ingressId\n        userId\n        expiresAt\n        createdAt\n        ingress {\n          targetEntityType\n          targetEntityId\n          appName\n          targetPort\n          frontends {\n            fieldId\n            url\n            state\n          }\n          id\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "71427211d7f3b0811d2a983432652900";

export default node;
