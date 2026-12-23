/**
 * @generated SignedSource<<384ef36117818a976f7ea0abb0f4cc44>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainDesiredState = "PURGED" | "%future added value";
export type DomainState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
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
export type UserOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  email?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
  username?: OrderDirection | null | undefined;
};
export type ProjectMemberListQuery$variables = {
  filter?: ScopedUserFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<UserOrderBy> | null | undefined;
  projectId: string;
  scope: UserScope;
};
export type ProjectMemberListQuery$data = {
  readonly project: {
    readonly domainId: string;
    readonly type: ProjectType;
  } | null | undefined;
  readonly scopedUsers: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
      readonly fullName: string | null | undefined;
      readonly id: string;
      readonly role: UserRole;
      readonly username: string;
    }>;
    readonly totalCount: number;
  };
};
export type ProjectMemberListQuery = {
  response: ProjectMemberListQuery$data;
  variables: ProjectMemberListQuery$variables;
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
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v6 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v10 = {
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
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v9/*: any*/),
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
          "name": "username",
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
          "name": "role",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectMemberListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          (v8/*: any*/)
        ],
        "storageKey": null
      },
      (v10/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v5/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ProjectMemberListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/)
        ],
        "storageKey": null
      },
      (v10/*: any*/)
    ]
  },
  "params": {
    "cacheID": "a4bb83d301b87aa9291b58df7c0cca79",
    "id": null,
    "metadata": {},
    "name": "ProjectMemberListQuery",
    "operationKind": "query",
    "text": "query ProjectMemberListQuery(\n  $projectId: UUID!\n  $scope: UserScope!\n  $filter: ScopedUserFilter\n  $orderBy: [UserOrderBy!]\n  $limit: Int!\n  $offset: Int!\n) {\n  project(id: $projectId) {\n    type\n    domainId\n    id\n  }\n  scopedUsers(scope: $scope, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      email\n      username\n      fullName\n      role\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9c2fa791d000dc6efb1c64c721ad1776";

export default node;
