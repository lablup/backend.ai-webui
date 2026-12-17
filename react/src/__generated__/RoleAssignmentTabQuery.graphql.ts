/**
 * @generated SignedSource<<ae20cc6b9850360ef9ba22ebf22e0c7f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminRoleUserFilter = {
  AND?: ReadonlyArray<AdminRoleUserFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminRoleUserFilter> | null | undefined;
  OR?: ReadonlyArray<AdminRoleUserFilter> | null | undefined;
  grantedAt?: DateTimeFilter | null | undefined;
  grantedBy?: UUIDFilter | null | undefined;
  roleId?: UUIDFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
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
export type RoleUserOrderBy = {
  grantedAt?: OrderDirection | null | undefined;
};
export type RoleAssignmentTabQuery$variables = {
  filter?: AdminRoleUserFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<RoleUserOrderBy> | null | undefined;
};
export type RoleAssignmentTabQuery$data = {
  readonly adminRoleUsers: {
    readonly items: ReadonlyArray<{
      readonly grantedAt: string;
      readonly id: string;
      readonly user: {
        readonly email: string;
        readonly fullName: string | null | undefined;
        readonly id: string;
      } | null | undefined;
      readonly userId: string;
    }>;
    readonly totalCount: number;
  };
};
export type RoleAssignmentTabQuery = {
  response: RoleAssignmentTabQuery$data;
  variables: RoleAssignmentTabQuery$variables;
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = [
  {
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
        "kind": "Variable",
        "name": "orderBy",
        "variableName": "orderBy"
      }
    ],
    "concreteType": "RoleUserPage",
    "kind": "LinkedField",
    "name": "adminRoleUsers",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RoleUser",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "userId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "grantedAt",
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
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fullName",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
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
];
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
    "name": "RoleAssignmentTabQuery",
    "selections": (v5/*: any*/),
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
    "name": "RoleAssignmentTabQuery",
    "selections": (v5/*: any*/)
  },
  "params": {
    "cacheID": "1fe3b33f374745310d09bbcc463774d3",
    "id": null,
    "metadata": {},
    "name": "RoleAssignmentTabQuery",
    "operationKind": "query",
    "text": "query RoleAssignmentTabQuery(\n  $filter: AdminRoleUserFilter\n  $orderBy: [RoleUserOrderBy!]\n  $limit: Int!\n  $offset: Int!\n) {\n  adminRoleUsers(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    items {\n      id\n      userId\n      grantedAt\n      user {\n        id\n        email\n        fullName\n      }\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "c6dc8b1018de02125e09312be5f1105d";

export default node;
