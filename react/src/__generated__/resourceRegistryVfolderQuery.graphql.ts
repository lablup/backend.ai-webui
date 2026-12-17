/**
 * @generated SignedSource<<100ad6cb83c3b4dfde5828bf1fb8abf5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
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
export type resourceRegistryVfolderQuery$variables = {
  filter?: ScopedVFolderFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<VFolderOrderBy> | null | undefined;
  scope: VFolderScope;
};
export type resourceRegistryVfolderQuery$data = {
  readonly scopedVFolders: Result<{
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly state: VFolderState;
      readonly storageVolume: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly storageVolumeId: string | null | undefined;
      readonly usageMode: VFolderUsageMode;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type resourceRegistryVfolderQuery = {
  response: resourceRegistryVfolderQuery$data;
  variables: resourceRegistryVfolderQuery$variables;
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
  "name": "scope"
},
v5 = [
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
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "usageMode",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "storageVolumeId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "resourceRegistryVfolderQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v5/*: any*/),
          "concreteType": "VFolderPage",
          "kind": "LinkedField",
          "name": "scopedVFolders",
          "plural": false,
          "selections": [
            (v6/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "VFolder",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v7/*: any*/),
                (v8/*: any*/),
                (v9/*: any*/),
                (v10/*: any*/),
                (v11/*: any*/),
                (v12/*: any*/),
                (v13/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "StorageVolume",
                  "kind": "LinkedField",
                  "name": "storageVolume",
                  "plural": false,
                  "selections": [
                    (v8/*: any*/),
                    (v9/*: any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "resourceRegistryVfolderQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "VFolderPage",
        "kind": "LinkedField",
        "name": "scopedVFolders",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "VFolder",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageVolume",
                "kind": "LinkedField",
                "name": "storageVolume",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v7/*: any*/)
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
    "cacheID": "97bea1f6915a4bd994de60b41e4e567b",
    "id": null,
    "metadata": {},
    "name": "resourceRegistryVfolderQuery",
    "operationKind": "query",
    "text": "query resourceRegistryVfolderQuery(\n  $scope: VFolderScope!\n  $filter: ScopedVFolderFilter\n  $orderBy: [VFolderOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  scopedVFolders(scope: $scope, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      usageMode\n      state\n      createdAt\n      storageVolumeId\n      storageVolume {\n        entityId\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "142a51aa7a979608dc8a4308abd9c05b";

export default node;
