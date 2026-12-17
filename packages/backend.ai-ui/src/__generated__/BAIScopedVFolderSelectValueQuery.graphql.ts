/**
 * @generated SignedSource<<d2710e3915e0fac06cc34acf0604c7ed>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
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
export type BAIScopedVFolderSelectValueQuery$variables = {
  filter?: ScopedVFolderFilter | null | undefined;
  limit: number;
  scope: VFolderScope;
  skip: boolean;
};
export type BAIScopedVFolderSelectValueQuery$data = {
  readonly scopedVFolders?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly mountPermission: VFolderMountPermission;
      readonly name: string;
      readonly storageVolume: {
        readonly name: string;
      } | null | undefined;
    }>;
  };
};
export type BAIScopedVFolderSelectValueQuery = {
  response: BAIScopedVFolderSelectValueQuery$data;
  variables: BAIScopedVFolderSelectValueQuery$variables;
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
  "name": "scope"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skip"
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
    "name": "scope",
    "variableName": "scope"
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
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPermission",
  "storageKey": null
};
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
    "name": "BAIScopedVFolderSelectValueQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "scopedVFolders",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "StorageVolume",
                    "kind": "LinkedField",
                    "name": "storageVolume",
                    "plural": false,
                    "selections": [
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
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIScopedVFolderSelectValueQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "scopedVFolders",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
                  (v8/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "StorageVolume",
                    "kind": "LinkedField",
                    "name": "storageVolume",
                    "plural": false,
                    "selections": [
                      (v7/*: any*/),
                      (v5/*: any*/)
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
      }
    ]
  },
  "params": {
    "cacheID": "f6d00396b51ae3d3bdee3a8250d0a8a3",
    "id": null,
    "metadata": {},
    "name": "BAIScopedVFolderSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIScopedVFolderSelectValueQuery(\n  $scope: VFolderScope!\n  $filter: ScopedVFolderFilter\n  $limit: Int!\n  $skip: Boolean!\n) {\n  scopedVFolders(scope: $scope, filter: $filter, limit: $limit) @skip(if: $skip) {\n    items {\n      id\n      entityId\n      name\n      mountPermission\n      storageVolume {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bcb3eb8713ab565a3368b659f1b66d6d";

export default node;
