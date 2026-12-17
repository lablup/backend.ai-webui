/**
 * @generated SignedSource<<29bbf120251d52b659efce1d7e31093d>>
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
export type AdminProjectFilter = {
  AND?: ReadonlyArray<AdminProjectFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminProjectFilter> | null | undefined;
  OR?: ReadonlyArray<AdminProjectFilter> | null | undefined;
  containerRegistries?: ProjectContainerRegistryRelationFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: ProjectDesiredStateEnumFilter | null | undefined;
  domain?: DomainRelationFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: ProjectStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  type?: ProjectTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  users?: UserRelationFilter | null | undefined;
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
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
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
export type UserRelationFilter = {
  every?: UserFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: UserFilter | null | undefined;
  some?: UserFilter | null | undefined;
};
export type UserFilter = {
  containerMainGid?: IntFilter | null | undefined;
  containerUid?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: UserDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  email?: StringFilter | null | undefined;
  emailVerified?: boolean | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  fullName?: StringFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  isActive?: boolean | null | undefined;
  needPasswordChange?: boolean | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  role?: UserRoleEnumFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: UserStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  totpActivated?: boolean | null | undefined;
  totpActivatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  username?: StringFilter | null | undefined;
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
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type ProjectContainerRegistryRelationFilter = {
  every?: ProjectContainerRegistryFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ProjectContainerRegistryFilter | null | undefined;
  some?: ProjectContainerRegistryFilter | null | undefined;
};
export type ProjectContainerRegistryFilter = {
  isDefault?: boolean | null | undefined;
  namespaceId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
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
export type ProjectStoragePermissionTableLatestQuery$variables = {
  filter?: AdminProjectFilter | null | undefined;
};
export type ProjectStoragePermissionTableLatestQuery$data = {
  readonly adminProjects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly storageGroupAssignments: ReadonlyArray<{
        readonly storageGroupId: string;
        readonly storagePolicyId: string | null | undefined;
        readonly storageProfileId: string | null | undefined;
      }>;
    }>;
  };
};
export type ProjectStoragePermissionTableLatestQuery = {
  response: ProjectStoragePermissionTableLatestQuery$data;
  variables: ProjectStoragePermissionTableLatestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "concreteType": "ProjectStorageGroupAssignment",
  "kind": "LinkedField",
  "name": "storageGroupAssignments",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storagePolicyId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageProfileId",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/)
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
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
    "cacheID": "85fcdc3dcde460f8c4ed5bbb4138402e",
    "id": null,
    "metadata": {},
    "name": "ProjectStoragePermissionTableLatestQuery",
    "operationKind": "query",
    "text": "query ProjectStoragePermissionTableLatestQuery(\n  $filter: AdminProjectFilter\n) {\n  adminProjects(filter: $filter, limit: 100) {\n    items {\n      entityId\n      storageGroupAssignments {\n        storageGroupId\n        storagePolicyId\n        storageProfileId\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "69080fabf8eca4bd6c353c5c4cba903f";

export default node;
