/**
 * @generated SignedSource<<2b1dddea20d541647bc5b440b864eefc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type VFolderAutoMountState = "DELETED" | "READY" | "%future added value";
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderUsageMode = "DATA" | "GENERAL" | "MODEL" | "%future added value";
export type VFolderScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedVFolderFilter = {
  AND?: ReadonlyArray<ScopedVFolderFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedVFolderFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedVFolderFilter> | null | undefined;
  autoMounts?: VFolderAutoMountRelationFilter | null | undefined;
  cloneable?: boolean | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  deletedAt?: DateTimeFilter | null | undefined;
  desiredState?: VFolderDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  state?: VFolderStateEnumFilter | null | undefined;
  storageVolumeId?: UUIDFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  usageMode?: VFolderUsageModeEnumFilter | null | undefined;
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
export type VFolderUsageModeEnumFilter = {
  equals?: VFolderUsageMode | null | undefined;
  in?: ReadonlyArray<VFolderUsageMode> | null | undefined;
  notEquals?: VFolderUsageMode | null | undefined;
  notIn?: ReadonlyArray<VFolderUsageMode> | null | undefined;
};
export type VFolderStateEnumFilter = {
  equals?: VFolderState | null | undefined;
  in?: ReadonlyArray<VFolderState> | null | undefined;
  notEquals?: VFolderState | null | undefined;
  notIn?: ReadonlyArray<VFolderState> | null | undefined;
};
export type VFolderDesiredStateEnumFilter = {
  equals?: VFolderDesiredState | null | undefined;
  in?: ReadonlyArray<VFolderDesiredState> | null | undefined;
  notEquals?: VFolderDesiredState | null | undefined;
  notIn?: ReadonlyArray<VFolderDesiredState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type VFolderAutoMountRelationFilter = {
  every?: VFolderAutoMountFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: VFolderAutoMountFilter | null | undefined;
  some?: VFolderAutoMountFilter | null | undefined;
};
export type VFolderAutoMountFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  deletedAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  mountDestination?: StringFilter | null | undefined;
  mountPermission?: VFolderMountPermissionEnumFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  state?: VFolderAutoMountStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
  vfolderId?: UUIDFilter | null | undefined;
};
export type VFolderMountPermissionEnumFilter = {
  equals?: VFolderMountPermission | null | undefined;
  in?: ReadonlyArray<VFolderMountPermission> | null | undefined;
  notEquals?: VFolderMountPermission | null | undefined;
  notIn?: ReadonlyArray<VFolderMountPermission> | null | undefined;
};
export type VFolderAutoMountStateEnumFilter = {
  equals?: VFolderAutoMountState | null | undefined;
  in?: ReadonlyArray<VFolderAutoMountState> | null | undefined;
  notEquals?: VFolderAutoMountState | null | undefined;
  notIn?: ReadonlyArray<VFolderAutoMountState> | null | undefined;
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
export type VFolderOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  deletedAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
  usageMode?: OrderDirection | null | undefined;
};
export type VFolderNodeListPageQuery$variables = {
  filter?: ScopedVFolderFilter | null | undefined;
  filterForActiveCount?: ScopedVFolderFilter | null | undefined;
  filterForDeletedCount?: ScopedVFolderFilter | null | undefined;
  isMine: boolean;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<VFolderOrderBy> | null | undefined;
  scope: VFolderScope;
};
export type VFolderNodeListPageQuery$data = {
  readonly active?: {
    readonly totalCount: number;
  };
  readonly deleted?: {
    readonly totalCount: number;
  };
  readonly mine?: {
    readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeListPageRowsFragment">;
  };
  readonly myActive?: {
    readonly totalCount: number;
  };
  readonly myDeleted?: {
    readonly totalCount: number;
  };
  readonly scoped?: {
    readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeListPageRowsFragment">;
  };
};
export type VFolderNodeListPageQuery = {
  response: VFolderNodeListPageQuery$data;
  variables: VFolderNodeListPageQuery$variables;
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
  "name": "filterForActiveCount"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filterForDeletedCount"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isMine"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v8 = {
  "kind": "Variable",
  "name": "filter",
  "variableName": "filter"
},
v9 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v10 = {
  "kind": "Variable",
  "name": "offset",
  "variableName": "offset"
},
v11 = {
  "kind": "Variable",
  "name": "orderBy",
  "variableName": "orderBy"
},
v12 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v13 = [
  (v8/*: any*/),
  (v9/*: any*/),
  (v10/*: any*/),
  (v11/*: any*/),
  (v12/*: any*/)
],
v14 = [
  {
    "args": null,
    "kind": "FragmentSpread",
    "name": "VFolderNodeListPageRowsFragment"
  }
],
v15 = {
  "kind": "Variable",
  "name": "filter",
  "variableName": "filterForActiveCount"
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v17 = [
  (v16/*: any*/)
],
v18 = {
  "alias": "active",
  "args": [
    (v15/*: any*/),
    (v12/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v17/*: any*/),
  "storageKey": null
},
v19 = {
  "kind": "Variable",
  "name": "filter",
  "variableName": "filterForDeletedCount"
},
v20 = {
  "alias": "deleted",
  "args": [
    (v19/*: any*/),
    (v12/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v17/*: any*/),
  "storageKey": null
},
v21 = [
  (v8/*: any*/),
  (v9/*: any*/),
  (v10/*: any*/),
  (v11/*: any*/)
],
v22 = {
  "alias": "myActive",
  "args": [
    (v15/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "myVFolders",
  "plural": false,
  "selections": (v17/*: any*/),
  "storageKey": null
},
v23 = {
  "alias": "myDeleted",
  "args": [
    (v19/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "myVFolders",
  "plural": false,
  "selections": (v17/*: any*/),
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v28 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPermission",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v33 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v24/*: any*/),
      (v25/*: any*/),
      (v26/*: any*/),
      {
        "alias": "vfolderState",
        "args": null,
        "kind": "ScalarField",
        "name": "state",
        "storageKey": null
      },
      {
        "alias": "vfolderDesiredState",
        "args": null,
        "kind": "ScalarField",
        "name": "desiredState",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "usageMode",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "cloneable",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "quotaScopeId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ownerUserEmail",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ownerProjectName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ownerProjectType",
        "storageKey": null
      },
      (v27/*: any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "permissions",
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
        "concreteType": "StorageVolume",
        "kind": "LinkedField",
        "name": "storageVolume",
        "plural": false,
        "selections": [
          (v26/*: any*/),
          (v24/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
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
            "name": "creatorId",
            "storageKey": null
          },
          (v24/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": [
          (v28/*: any*/),
          {
            "kind": "Literal",
            "name": "orderBy",
            "value": [
              {
                "key": "ASC"
              }
            ]
          }
        ],
        "concreteType": "EntityLabelPage",
        "kind": "LinkedField",
        "name": "entityLabels",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityLabel",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "key",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "value",
                "storageKey": null
              },
              (v24/*: any*/),
              (v29/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": [
          {
            "kind": "Literal",
            "name": "limit",
            "value": 1
          }
        ],
        "concreteType": "VFolderAutoMountPage",
        "kind": "LinkedField",
        "name": "autoMounts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "VFolderAutoMount",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v24/*: any*/),
              (v25/*: any*/),
              (v27/*: any*/),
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
                "name": "mountDestination",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "subpath",
                "storageKey": null
              },
              (v30/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "autoMounts(limit:1)"
      },
      (v30/*: any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultMountPermission",
        "storageKey": null
      },
      {
        "kind": "InlineFragment",
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v31/*: any*/),
              (v32/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "result",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sessionType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionApp",
                "kind": "LinkedField",
                "name": "apps",
                "plural": true,
                "selections": [
                  (v26/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "protocol",
                    "storageKey": null
                  }
                ],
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
                  (v25/*: any*/),
                  (v24/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  (v28/*: any*/)
                ],
                "concreteType": "KernelPage",
                "kind": "LinkedField",
                "name": "kernels",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Kernel",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v29/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "containerId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Agent",
                        "kind": "LinkedField",
                        "name": "agent",
                        "plural": false,
                        "selections": [
                          (v25/*: any*/),
                          (v26/*: any*/),
                          (v24/*: any*/)
                        ],
                        "storageKey": null
                      },
                      (v24/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterIdx",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterRole",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterHostname",
                        "storageKey": null
                      },
                      (v32/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "kernels(limit:100)"
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "terminatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterSize",
                "storageKey": null
              }
            ],
            "type": "Session",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              (v31/*: any*/)
            ],
            "type": "VFolder",
            "abstractKey": null
          }
        ],
        "type": "Node",
        "abstractKey": "__isNode"
      }
    ],
    "storageKey": null
  },
  (v16/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderNodeListPageQuery",
    "selections": [
      {
        "condition": "isMine",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "scoped",
            "args": (v13/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "scopedVFolders",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          },
          (v18/*: any*/),
          (v20/*: any*/)
        ]
      },
      {
        "condition": "isMine",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "mine",
            "args": (v21/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "myVFolders",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          },
          (v22/*: any*/),
          (v23/*: any*/)
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v3/*: any*/),
      (v7/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v0/*: any*/),
      (v6/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "VFolderNodeListPageQuery",
    "selections": [
      {
        "condition": "isMine",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "scoped",
            "args": (v13/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "scopedVFolders",
            "plural": false,
            "selections": (v33/*: any*/),
            "storageKey": null
          },
          (v18/*: any*/),
          (v20/*: any*/)
        ]
      },
      {
        "condition": "isMine",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "mine",
            "args": (v21/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "myVFolders",
            "plural": false,
            "selections": (v33/*: any*/),
            "storageKey": null
          },
          (v22/*: any*/),
          (v23/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "3b0a7cb51a39440906374322eb16b14c",
    "id": null,
    "metadata": {},
    "name": "VFolderNodeListPageQuery",
    "operationKind": "query",
    "text": "query VFolderNodeListPageQuery(\n  $isMine: Boolean!\n  $scope: VFolderScope!\n  $limit: Int!\n  $offset: Int!\n  $filter: ScopedVFolderFilter\n  $orderBy: [VFolderOrderBy!]\n  $filterForActiveCount: ScopedVFolderFilter\n  $filterForDeletedCount: ScopedVFolderFilter\n) {\n  scoped: scopedVFolders(scope: $scope, limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) @skip(if: $isMine) {\n    ...VFolderNodeListPageRowsFragment\n  }\n  active: scopedVFolders(scope: $scope, filter: $filterForActiveCount) @skip(if: $isMine) {\n    totalCount\n  }\n  deleted: scopedVFolders(scope: $scope, filter: $filterForDeletedCount) @skip(if: $isMine) {\n    totalCount\n  }\n  mine: myVFolders(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) @include(if: $isMine) {\n    ...VFolderNodeListPageRowsFragment\n  }\n  myActive: myVFolders(filter: $filterForActiveCount) @include(if: $isMine) {\n    totalCount\n  }\n  myDeleted: myVFolders(filter: $filterForDeletedCount) @include(if: $isMine) {\n    totalCount\n  }\n}\n\nfragment BAIComputeSessionNodeNotificationItemFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  result\n  ...SessionActionButtonsFragment\n  ...SessionStatusBadgeFragment\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment BAINodeNotificationItemFragment on Node {\n  __isNode: __typename\n  ... on Session {\n    __typename\n    state\n    name\n    entityId\n    ...BAIComputeSessionNodeNotificationItemFragment\n  }\n  ... on VFolder {\n    __typename\n    ...BAIVirtualFolderNodeNotificationItemV2Fragment\n  }\n  id\n}\n\nfragment BAIVirtualFolderNodeNotificationItemV2Fragment on VFolder {\n  id\n  entityId\n  name\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  terminatedAt\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment DeleteForeverVFolderModalV2Fragment on VFolder {\n  id\n  entityId\n  name\n}\n\nfragment DeleteVFolderModalV2Fragment on VFolder {\n  id\n  entityId\n  name\n  permissions\n}\n\nfragment InviteFolderSettingModalFragment on VFolder {\n  id\n  entityId\n  name\n  usageMode\n  defaultMountPermission\n  projectId\n  quotaScopeId\n  ownerProjectType\n  permissions\n}\n\nfragment RestoreVFolderModalV2Fragment on VFolder {\n  id\n  entityId\n  name\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  apps {\n    name\n    protocol\n  }\n  ...useBackendAIAppLauncherFragment\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n\nfragment SharedFolderPermissionInfoModalV2Fragment on VFolder {\n  id\n  entityId\n  name\n  quotaScopeId\n  ownerUserEmail\n  ownerProjectName\n  ownerProjectType\n  ...VFolderPermissionCellV2Fragment\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment VFolderNodeIdenticonV2Fragment on VFolder {\n  entityId\n}\n\nfragment VFolderNodeListPageRowsFragment on VFolderPage {\n  items {\n    id\n    entityId\n    name\n    vfolderState: state\n    vfolderDesiredState: desiredState\n    ...VFolderNodesV2Fragment\n    ...WebMCPVFolderListToolsFragment\n    ...DeleteVFolderModalV2Fragment\n    ...DeleteForeverVFolderModalV2Fragment\n    ...RestoreVFolderModalV2Fragment\n  }\n  totalCount\n}\n\nfragment VFolderNodesV2AutoMountCellFragment on VFolder {\n  autoMounts(limit: 1) {\n    items {\n      id\n      entityId\n      projectId\n      userId\n      mountDestination\n      subpath\n      mountPermission\n    }\n  }\n}\n\nfragment VFolderNodesV2Fragment on VFolder {\n  id\n  entityId\n  name\n  vfolderState: state\n  vfolderDesiredState: desiredState\n  usageMode\n  cloneable\n  quotaScopeId\n  ownerUserEmail\n  ownerProjectName\n  ownerProjectType\n  projectId\n  permissions\n  createdAt\n  updatedAt\n  storageVolume {\n    name\n    id\n  }\n  project {\n    type\n    creatorId\n    id\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...VFolderNodesV2AutoMountCellFragment\n  ...VFolderNodeIdenticonV2Fragment\n  ...SharedFolderPermissionInfoModalV2Fragment\n  ...InviteFolderSettingModalFragment\n  ...BAINodeNotificationItemFragment\n  ...DeleteForeverVFolderModalV2Fragment\n}\n\nfragment VFolderPermissionCellV2Fragment on VFolder {\n  mountPermission\n}\n\nfragment WebMCPVFolderListToolsFragment on VFolder {\n  entityId\n  name\n  vfolderState: state\n  usageMode\n  cloneable\n  createdAt\n  quotaScopeId\n  ownerUserEmail\n  ownerProjectName\n  ownerProjectType\n  storageVolume {\n    name\n    id\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "f14388d8472c76ca9cbeea4196050cff";

export default node;
