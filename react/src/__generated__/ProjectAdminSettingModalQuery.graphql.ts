/**
 * @generated SignedSource<<c1240c5b6357c618628ae6f8d9eb10b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RolePresetState = "DELETED" | "READY" | "%future added value";
export type RoleSource = "CUSTOM" | "SYSTEM" | "%future added value";
export type RoleState = "DELETED" | "READY" | "%future added value";
export type AdminRoleFilter = {
  AND?: ReadonlyArray<AdminRoleFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminRoleFilter> | null | undefined;
  OR?: ReadonlyArray<AdminRoleFilter> | null | undefined;
  autoAssign?: boolean | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  permissions?: PermissionRelationFilter | null | undefined;
  rolePreset?: RolePresetRelationFilter | null | undefined;
  rolePresetId?: UUIDFilter | null | undefined;
  scopeId?: UUIDFilter | null | undefined;
  scopeType?: StringFilter | null | undefined;
  source?: RoleSourceEnumFilter | null | undefined;
  state?: RoleStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  users?: RoleUserRelationFilter | null | undefined;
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
export type RoleSourceEnumFilter = {
  equals?: RoleSource | null | undefined;
  in?: ReadonlyArray<RoleSource> | null | undefined;
  notEquals?: RoleSource | null | undefined;
  notIn?: ReadonlyArray<RoleSource> | null | undefined;
};
export type RoleStateEnumFilter = {
  equals?: RoleState | null | undefined;
  in?: ReadonlyArray<RoleState> | null | undefined;
  notEquals?: RoleState | null | undefined;
  notIn?: ReadonlyArray<RoleState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type RoleUserRelationFilter = {
  every?: RoleUserFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: RoleUserFilter | null | undefined;
  some?: RoleUserFilter | null | undefined;
};
export type RoleUserFilter = {
  grantedAt?: DateTimeFilter | null | undefined;
  grantedBy?: UUIDFilter | null | undefined;
  roleId?: UUIDFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
};
export type PermissionRelationFilter = {
  every?: PermissionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: PermissionFilter | null | undefined;
  some?: PermissionFilter | null | undefined;
};
export type PermissionFilter = {
  allFields?: boolean | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  permission?: PermissionBitEnumFilter | null | undefined;
  roleId?: UUIDFilter | null | undefined;
};
export type PermissionBitEnumFilter = {
  equals?: PermissionBit | null | undefined;
  in?: ReadonlyArray<PermissionBit> | null | undefined;
  notEquals?: PermissionBit | null | undefined;
  notIn?: ReadonlyArray<PermissionBit> | null | undefined;
};
export type RolePresetRelationFilter = {
  every?: RolePresetFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: RolePresetFilter | null | undefined;
  some?: RolePresetFilter | null | undefined;
};
export type RolePresetFilter = {
  autoAssign?: boolean | null | undefined;
  autoAssignToOwner?: boolean | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  scopeId?: UUIDFilter | null | undefined;
  scopeType?: StringFilter | null | undefined;
  state?: RolePresetStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type RolePresetStateEnumFilter = {
  equals?: RolePresetState | null | undefined;
  in?: ReadonlyArray<RolePresetState> | null | undefined;
  notEquals?: RolePresetState | null | undefined;
  notIn?: ReadonlyArray<RolePresetState> | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type ProjectAdminSettingModalQuery$variables = {
  filter?: AdminRoleFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
};
export type ProjectAdminSettingModalQuery$data = {
  readonly adminRoles: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly users: {
        readonly items: ReadonlyArray<{
          readonly id: string;
          readonly user: {
            readonly email: string;
            readonly id: string;
          } | null | undefined;
          readonly userId: string;
        }>;
        readonly totalCount: number;
      };
    }>;
    readonly totalCount: number;
  };
};
export type ProjectAdminSettingModalQuery = {
  response: ProjectAdminSettingModalQuery$data;
  variables: ProjectAdminSettingModalQuery$variables;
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
  "name": "totalCount",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "filter",
        "variableName": "filter"
      },
      {
        "kind": "Literal",
        "name": "limit",
        "value": 50
      }
    ],
    "concreteType": "RolePage",
    "kind": "LinkedField",
    "name": "adminRoles",
    "plural": false,
    "selections": [
      (v1/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          (v2/*: any*/),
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
            "name": "name",
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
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
            "name": "users",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RoleUser",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/),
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
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "user",
                    "plural": false,
                    "selections": [
                      (v2/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "email",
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
          }
        ],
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
    "name": "ProjectAdminSettingModalQuery",
    "selections": (v3/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminSettingModalQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "3016744c841cf8947ab05e21c0ee638b",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminSettingModalQuery",
    "operationKind": "query",
    "text": "query ProjectAdminSettingModalQuery(\n  $filter: AdminRoleFilter\n  $limit: Int\n  $offset: Int\n) {\n  adminRoles(filter: $filter, limit: 50) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      users(limit: $limit, offset: $offset) {\n        totalCount\n        items {\n          id\n          userId\n          user {\n            id\n            email\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "01cba673e7795dba66c38cbc2b8b172f";

export default node;
