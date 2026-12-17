/**
 * @generated SignedSource<<20f98707499edaaf665a8a3232668b02>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type LoginSessionStatus = "ACTIVE" | "INVALIDATED" | "REVOKED" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ScopedLoginSessionFilter = {
  AND?: ReadonlyArray<ScopedLoginSessionFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedLoginSessionFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedLoginSessionFilter> | null | undefined;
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
export type LoginSessionQuery$variables = {
  filter?: ScopedLoginSessionFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<LoginSessionOrderBy> | null | undefined;
};
export type LoginSessionQuery$data = {
  readonly myLoginSessions: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAILoginSessionTableFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type LoginSessionQuery = {
  response: LoginSessionQuery$data;
  variables: LoginSessionQuery$variables;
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
  "name": "totalCount",
  "storageKey": null
},
v6 = {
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
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "LoginSessionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "LoginSessionPage",
        "kind": "LinkedField",
        "name": "myLoginSessions",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "LoginSession",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAILoginSessionTableFragment"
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
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "LoginSessionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "LoginSessionPage",
        "kind": "LinkedField",
        "name": "myLoginSessions",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "LoginSession",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fieldId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "lastAccessedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  }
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
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "name",
                    "storageKey": null
                  },
                  (v6/*: any*/)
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
    "cacheID": "2987ee831a412d3c42444c6d477fee9f",
    "id": null,
    "metadata": {},
    "name": "LoginSessionQuery",
    "operationKind": "query",
    "text": "query LoginSessionQuery(\n  $filter: ScopedLoginSessionFilter\n  $orderBy: [LoginSessionOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  myLoginSessions(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...BAILoginSessionTableFragment\n      id\n    }\n  }\n}\n\nfragment BAILoginSessionTableFragment on LoginSession {\n  id\n  fieldId\n  createdAt\n  lastAccessedAt\n  user {\n    id\n    email\n  }\n  loginClientType {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "47a8e2613861cc96ba692b4bae76543d";

export default node;
