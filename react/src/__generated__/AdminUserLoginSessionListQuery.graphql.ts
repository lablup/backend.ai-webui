/**
 * @generated SignedSource<<8e845a362262ba21f29063d0a8cb47b2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type LoginSessionStatus = "ACTIVE" | "INVALIDATED" | "REVOKED" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminLoginSessionFilter = {
  AND?: ReadonlyArray<AdminLoginSessionFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminLoginSessionFilter> | null | undefined;
  OR?: ReadonlyArray<AdminLoginSessionFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  invalidatedAt?: DateTimeFilter | null | undefined;
  lastAccessedAt?: DateTimeFilter | null | undefined;
  loginClientTypeId?: UUIDFilter | null | undefined;
  status?: LoginSessionStatusEnumFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type LoginSessionStatusEnumFilter = {
  equals?: LoginSessionStatus | null | undefined;
  in?: ReadonlyArray<LoginSessionStatus> | null | undefined;
  notEquals?: LoginSessionStatus | null | undefined;
  notIn?: ReadonlyArray<LoginSessionStatus> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type LoginSessionOrderBy = {
  createdAt?: OrderDirection | null | undefined;
};
export type AdminUserLoginSessionListQuery$variables = {
  filter?: AdminLoginSessionFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<LoginSessionOrderBy> | null | undefined;
};
export type AdminUserLoginSessionListQuery$data = {
  readonly adminLoginSessions: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly fieldId: string;
      readonly id: string;
      readonly invalidatedAt: string | null | undefined;
      readonly lastAccessedAt: string | null | undefined;
      readonly loginClientType: {
        readonly name: string;
      } | null | undefined;
      readonly status: LoginSessionStatus;
      readonly user: {
        readonly email: string;
        readonly fullName: string | null | undefined;
      } | null | undefined;
      readonly userId: string;
    }>;
    readonly totalCount: number;
  };
};
export type AdminUserLoginSessionListQuery = {
  response: AdminUserLoginSessionListQuery$data;
  variables: AdminUserLoginSessionListQuery$variables;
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
v4 = [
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
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "lastAccessedAt",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "invalidatedAt",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fullName",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminUserLoginSessionListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "LoginSessionPage",
        "kind": "LinkedField",
        "name": "adminLoginSessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "LoginSession",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v12/*: any*/),
                  (v13/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "LoginClientType",
                "kind": "LinkedField",
                "name": "loginClientType",
                "plural": false,
                "selections": [
                  (v14/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v15/*: any*/)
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
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminUserLoginSessionListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "LoginSessionPage",
        "kind": "LinkedField",
        "name": "adminLoginSessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "LoginSession",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v12/*: any*/),
                  (v13/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "LoginClientType",
                "kind": "LinkedField",
                "name": "loginClientType",
                "plural": false,
                "selections": [
                  (v14/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v15/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "473b8f802caeb0ac79da623c9f5831c3",
    "id": null,
    "metadata": {},
    "name": "AdminUserLoginSessionListQuery",
    "operationKind": "query",
    "text": "query AdminUserLoginSessionListQuery(\n  $limit: Int\n  $offset: Int\n  $filter: AdminLoginSessionFilter\n  $orderBy: [LoginSessionOrderBy!]\n) {\n  adminLoginSessions(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n    items {\n      id\n      fieldId\n      userId\n      status\n      createdAt\n      lastAccessedAt\n      invalidatedAt\n      user {\n        email\n        fullName\n        id\n      }\n      loginClientType {\n        name\n        id\n      }\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "f4ea8795b205a39c5e75189477622aaa";

export default node;
