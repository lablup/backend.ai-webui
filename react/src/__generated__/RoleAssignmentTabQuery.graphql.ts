/**
 * @generated SignedSource<<dd88a7bfc630a5bd3c344f9e961ca1b2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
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
export type RoleAssignmentTabQuery$variables = {
  filter?: AdminRoleUserFilter | null | undefined;
  limit: number;
  offset: number;
  roleId: string;
};
export type RoleAssignmentTabQuery$data = {
  readonly adminRoleUsers: {
    readonly items: ReadonlyArray<{
      readonly grantedAt: string;
      readonly id: string;
      readonly user: {
        readonly email: string;
        readonly entityId: string;
        readonly fullName: string | null | undefined;
        readonly id: string;
        readonly state: UserState;
      } | null | undefined;
      readonly userId: string;
    }>;
    readonly totalCount: number;
  };
  readonly role: {
    readonly scopeAdminPermissions: {
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type RoleAssignmentTabQuery = {
  response: RoleAssignmentTabQuery$data;
  variables: RoleAssignmentTabQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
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
    "name": "roleId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "roleId"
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
  "alias": "scopeAdminPermissions",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "entityType": {
          "iEquals": "scope_admin"
        }
      }
    },
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": [
    (v2/*: any*/)
  ],
  "storageKey": "permissions(filter:{\"entityType\":{\"iEquals\":\"scope_admin\"}},limit:1)"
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
              "name": "entityId",
              "storageKey": null
            },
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
        }
      ],
      "storageKey": null
    },
    (v2/*: any*/)
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RoleAssignmentTabQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v3/*: any*/)
        ],
        "storageKey": null
      },
      (v5/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RoleAssignmentTabQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      },
      (v5/*: any*/)
    ]
  },
  "params": {
    "cacheID": "6e84b61e37ed10b0fba1ee0feb5118ef",
    "id": null,
    "metadata": {},
    "name": "RoleAssignmentTabQuery",
    "operationKind": "query",
    "text": "query RoleAssignmentTabQuery(\n  $filter: AdminRoleUserFilter\n  $limit: Int!\n  $offset: Int!\n  $roleId: UUID!\n) {\n  role(id: $roleId) {\n    scopeAdminPermissions: permissions(filter: {entityType: {iEquals: \"scope_admin\"}}, limit: 1) {\n      totalCount\n    }\n    id\n  }\n  adminRoleUsers(filter: $filter, limit: $limit, offset: $offset) {\n    items {\n      id\n      userId\n      grantedAt\n      user {\n        id\n        entityId\n        email\n        fullName\n        state\n      }\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "28c903a4fa185573c8f3f604ea08c03f";

export default node;
