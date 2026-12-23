/**
 * @generated SignedSource<<dd1092ad80a89aea4aa3b6fc8d4fa582>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DomainDesiredState = "PURGED" | "%future added value";
export type DomainState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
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
export type ProjectOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ProjectPageQuery$variables = {
  filter?: AdminProjectFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ProjectOrderBy> | null | undefined;
};
export type ProjectPageQuery$data = {
  readonly adminProjects: {
    readonly items: ReadonlyArray<{
      readonly desiredState: ProjectDesiredState | null | undefined;
      readonly entityId: string;
      readonly id: string;
      readonly state: ProjectState;
      readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment" | "BAIProjectSettingModalFragment" | "BAIProjectTableFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type ProjectPageQuery = {
  response: ProjectPageQuery$data;
  variables: ProjectPageQuery$variables;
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
  "name": "entityId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v11 = [
  (v6/*: any*/),
  (v5/*: any*/),
  (v10/*: any*/)
],
v12 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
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
    "name": "ProjectPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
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
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIProjectSettingModalFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIProjectTableFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIProjectBulkEditModalFragment"
              }
            ],
            "storageKey": null
          },
          (v9/*: any*/)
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
    "name": "ProjectPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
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
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v10/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "description",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourcePolicy",
                "kind": "LinkedField",
                "name": "resourcePolicy",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v5/*: any*/),
                  (v10/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceLimit",
                    "kind": "LinkedField",
                    "name": "totalResourceSlots",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "slotName",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "quantity",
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
                "concreteType": "StoragePolicy",
                "kind": "LinkedField",
                "name": "storagePolicy",
                "plural": false,
                "selections": (v11/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v12/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "resourceGroups",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceGroup",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": (v11/*: any*/),
                    "storageKey": null
                  }
                ],
                "storageKey": "resourceGroups(limit:100)"
              },
              {
                "alias": null,
                "args": (v12/*: any*/),
                "concreteType": "ProjectContainerRegistryPage",
                "kind": "LinkedField",
                "name": "containerRegistries",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ProjectContainerRegistry",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "namespaceId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "isDefault",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ContainerRegistryNamespace",
                        "kind": "LinkedField",
                        "name": "namespace",
                        "plural": false,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "namespace",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ContainerRegistry",
                            "kind": "LinkedField",
                            "name": "registry",
                            "plural": false,
                            "selections": [
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "registryName",
                                "storageKey": null
                              },
                              (v5/*: any*/)
                            ],
                            "storageKey": null
                          },
                          (v5/*: any*/)
                        ],
                        "storageKey": null
                      },
                      (v5/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "containerRegistries(limit:100)"
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "integrationName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "type",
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
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": [
                  (v10/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v9/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "30f678ce873fb271071ca1742a2811fb",
    "id": null,
    "metadata": {},
    "name": "ProjectPageQuery",
    "operationKind": "query",
    "text": "query ProjectPageQuery(\n  $limit: Int!\n  $offset: Int!\n  $filter: AdminProjectFilter\n  $orderBy: [ProjectOrderBy!]\n) {\n  adminProjects(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n    items {\n      id\n      entityId\n      state\n      desiredState\n      ...BAIProjectSettingModalFragment\n      ...BAIProjectTableFragment\n      ...BAIProjectBulkEditModalFragment\n    }\n    totalCount\n  }\n}\n\nfragment BAIProjectBulkEditModalFragment on Project {\n  entityId\n  name\n}\n\nfragment BAIProjectSettingModalFragment on Project {\n  id\n  entityId\n  name\n  description\n  resourcePolicy {\n    entityId\n    id\n  }\n  storagePolicy {\n    entityId\n    id\n  }\n  resourceGroups(limit: 100) {\n    items {\n      entityId\n      id\n    }\n  }\n  containerRegistries(limit: 100) {\n    items {\n      namespaceId\n      isDefault\n      namespace {\n        namespace\n        registry {\n          registryName\n          id\n        }\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment BAIProjectTableFragment on Project {\n  id\n  entityId\n  name\n  description\n  integrationName\n  type\n  state\n  desiredState\n  createdAt\n  updatedAt\n  domain {\n    name\n    id\n  }\n  resourcePolicy {\n    name\n    totalResourceSlots {\n      slotName\n      quantity\n    }\n    id\n  }\n  storagePolicy {\n    name\n    id\n  }\n  resourceGroups(limit: 100) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  containerRegistries(limit: 100) {\n    items {\n      id\n      isDefault\n      namespace {\n        namespace\n        registry {\n          registryName\n          id\n        }\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d552bcf2ea0b5c77d89dc50011b89db5";

export default node;
