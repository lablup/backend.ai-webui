/**
 * @generated SignedSource<<e1b0c1c7f5992571a76d2e114085ba5f>>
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
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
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
          (v1/*: any*/),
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
              (v1/*: any*/),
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RoleAssignmentTabQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RoleAssignmentTabQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "a23fbcdeeb1dd4b0331812647ef5f9ca",
    "id": null,
    "metadata": {},
    "name": "RoleAssignmentTabQuery",
    "operationKind": "query",
    "text": "query RoleAssignmentTabQuery(\n  $filter: AdminRoleUserFilter\n  $limit: Int!\n  $offset: Int!\n) {\n  adminRoleUsers(filter: $filter, limit: $limit, offset: $offset) {\n    items {\n      id\n      userId\n      grantedAt\n      user {\n        id\n        entityId\n        email\n        fullName\n        state\n      }\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca7438735efaba80b34e77086da7c306";

export default node;
