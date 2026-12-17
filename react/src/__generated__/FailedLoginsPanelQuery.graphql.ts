/**
 * @generated SignedSource<<38edc99c3ebdf42a34522e34b8e28828>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type LoginAttemptResult = "EVICTED" | "EXPIRED" | "FAILED_BLOCKED" | "FAILED_INVALID_CREDENTIALS" | "FAILED_PASSWORD_EXPIRED" | "FAILED_REJECTED_BY_HOOK" | "FAILED_SESSION_ALREADY_EXISTS" | "FAILED_USER_INACTIVE" | "LOGOUT" | "REVOKED_BY_ADMIN" | "REVOKED_BY_USER" | "SUCCESS" | "%future added value";
export type AdminLoginHistoryFilter = {
  AND?: ReadonlyArray<AdminLoginHistoryFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminLoginHistoryFilter> | null | undefined;
  OR?: ReadonlyArray<AdminLoginHistoryFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  result?: LoginAttemptResultEnumFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type LoginAttemptResultEnumFilter = {
  equals?: LoginAttemptResult | null | undefined;
  in?: ReadonlyArray<LoginAttemptResult> | null | undefined;
  notEquals?: LoginAttemptResult | null | undefined;
  notIn?: ReadonlyArray<LoginAttemptResult> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type FailedLoginsPanelQuery$variables = {
  failed: AdminLoginHistoryFilter;
  limit: number;
  offset: number;
};
export type FailedLoginsPanelQuery$data = {
  readonly failedLogins: Result<{
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly id: string;
      readonly result: LoginAttemptResult;
      readonly user: {
        readonly email: string;
      } | null | undefined;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type FailedLoginsPanelQuery = {
  response: FailedLoginsPanelQuery$data;
  variables: FailedLoginsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "failed"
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
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "failed"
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
        "createdAt": "DESC"
      }
    ]
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "result",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "FailedLoginsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "failedLogins",
          "args": (v1/*: any*/),
          "concreteType": "LoginHistoryPage",
          "kind": "LinkedField",
          "name": "adminLoginHistories",
          "plural": false,
          "selections": [
            (v2/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "LoginHistory",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v3/*: any*/),
                (v4/*: any*/),
                (v5/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "User",
                  "kind": "LinkedField",
                  "name": "user",
                  "plural": false,
                  "selections": [
                    (v6/*: any*/)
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FailedLoginsPanelQuery",
    "selections": [
      {
        "alias": "failedLogins",
        "args": (v1/*: any*/),
        "concreteType": "LoginHistoryPage",
        "kind": "LinkedField",
        "name": "adminLoginHistories",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "LoginHistory",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v3/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "ca53cb1c3a3cf58c703acd337a4acf35",
    "id": null,
    "metadata": {},
    "name": "FailedLoginsPanelQuery",
    "operationKind": "query",
    "text": "query FailedLoginsPanelQuery(\n  $failed: AdminLoginHistoryFilter!\n  $limit: Int!\n  $offset: Int!\n) {\n  failedLogins: adminLoginHistories(filter: $failed, orderBy: [{createdAt: DESC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      result\n      createdAt\n      user {\n        email\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e6eb7cbb109e6cbd53e1ed00d9955623";

export default node;
