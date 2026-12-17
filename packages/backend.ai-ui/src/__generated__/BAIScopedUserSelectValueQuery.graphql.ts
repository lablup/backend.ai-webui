/**
 * @generated SignedSource<<a0f556fe2dc2392dec09991e2ae0ab8c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainDesiredState = "PURGED" | "%future added value";
export type DomainState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectDesiredState = "PURGED" | "%future added value";
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type UserDesiredState = "PURGED" | "%future added value";
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type UserScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  roleIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedUserFilter = {
  AND?: ReadonlyArray<ScopedUserFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedUserFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedUserFilter> | null | undefined;
  containerMainGid?: IntFilter | null | undefined;
  containerUid?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: UserDesiredStateEnumFilter | null | undefined;
  domain?: DomainRelationFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  email?: StringFilter | null | undefined;
  emailVerified?: boolean | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  fullName?: StringFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  isActive?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  needPasswordChange?: boolean | null | undefined;
  projects?: ProjectRelationFilter | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  role?: UserRoleEnumFilter | null | undefined;
  roles?: RoleUserRelationFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: UserStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  totpActivated?: boolean | null | undefined;
  totpActivatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  username?: StringFilter | null | undefined;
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
export type UserRoleEnumFilter = {
  equals?: UserRole | null | undefined;
  in?: ReadonlyArray<UserRole> | null | undefined;
  notEquals?: UserRole | null | undefined;
  notIn?: ReadonlyArray<UserRole> | null | undefined;
};
export type UserStateEnumFilter = {
  equals?: UserState | null | undefined;
  in?: ReadonlyArray<UserState> | null | undefined;
  notEquals?: UserState | null | undefined;
  notIn?: ReadonlyArray<UserState> | null | undefined;
};
export type UserDesiredStateEnumFilter = {
  equals?: UserDesiredState | null | undefined;
  in?: ReadonlyArray<UserDesiredState> | null | undefined;
  notEquals?: UserDesiredState | null | undefined;
  notIn?: ReadonlyArray<UserDesiredState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type DomainRelationFilter = {
  every?: DomainFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DomainFilter | null | undefined;
  some?: DomainFilter | null | undefined;
};
export type DomainFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: DomainDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  state?: DomainStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type DomainDesiredStateEnumFilter = {
  equals?: DomainDesiredState | null | undefined;
  in?: ReadonlyArray<DomainDesiredState> | null | undefined;
  notEquals?: DomainDesiredState | null | undefined;
  notIn?: ReadonlyArray<DomainDesiredState> | null | undefined;
};
export type DomainStateEnumFilter = {
  equals?: DomainState | null | undefined;
  in?: ReadonlyArray<DomainState> | null | undefined;
  notEquals?: DomainState | null | undefined;
  notIn?: ReadonlyArray<DomainState> | null | undefined;
};
export type ProjectRelationFilter = {
  every?: ProjectFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ProjectFilter | null | undefined;
  some?: ProjectFilter | null | undefined;
};
export type ProjectFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: ProjectDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: ProjectStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  type?: ProjectTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type ProjectTypeEnumFilter = {
  equals?: ProjectType | null | undefined;
  in?: ReadonlyArray<ProjectType> | null | undefined;
  notEquals?: ProjectType | null | undefined;
  notIn?: ReadonlyArray<ProjectType> | null | undefined;
};
export type ProjectStateEnumFilter = {
  equals?: ProjectState | null | undefined;
  in?: ReadonlyArray<ProjectState> | null | undefined;
  notEquals?: ProjectState | null | undefined;
  notIn?: ReadonlyArray<ProjectState> | null | undefined;
};
export type ProjectDesiredStateEnumFilter = {
  equals?: ProjectDesiredState | null | undefined;
  in?: ReadonlyArray<ProjectDesiredState> | null | undefined;
  notEquals?: ProjectDesiredState | null | undefined;
  notIn?: ReadonlyArray<ProjectDesiredState> | null | undefined;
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
export type BAIScopedUserSelectValueQuery$variables = {
  limit: number;
  scope: UserScope;
  selectedFilter?: ScopedUserFilter | null | undefined;
  skipSelected: boolean;
};
export type BAIScopedUserSelectValueQuery$data = {
  readonly scopedUsers?: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
      readonly fullName: string | null | undefined;
      readonly id: string;
    }>;
  };
};
export type BAIScopedUserSelectValueQuery = {
  response: BAIScopedUserSelectValueQuery$data;
  variables: BAIScopedUserSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "selectedFilter"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSelected"
},
v4 = [
  {
    "condition": "skipSelected",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "selectedFilter"
          },
          {
            "kind": "Variable",
            "name": "limit",
            "variableName": "limit"
          },
          {
            "kind": "Literal",
            "name": "orderBy",
            "value": [
              {
                "email": "ASC"
              }
            ]
          },
          {
            "kind": "Variable",
            "name": "scope",
            "variableName": "scope"
          }
        ],
        "concreteType": "UserPage",
        "kind": "LinkedField",
        "name": "scopedUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              },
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
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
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
    "name": "BAIScopedUserSelectValueQuery",
    "selections": (v4/*: any*/),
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
    "name": "BAIScopedUserSelectValueQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "e6079285e3d820dc812288bc93dcdb44",
    "id": null,
    "metadata": {},
    "name": "BAIScopedUserSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIScopedUserSelectValueQuery(\n  $scope: UserScope!\n  $selectedFilter: ScopedUserFilter\n  $limit: Int!\n  $skipSelected: Boolean!\n) {\n  scopedUsers(orderBy: [{email: ASC}], scope: $scope, filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {\n    items {\n      id\n      entityId\n      email\n      fullName\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "815b67872c936dc2c18dc7bfc9d63fcd";

export default node;
