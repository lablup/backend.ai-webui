/**
 * @generated SignedSource<<4afa71c0d1aeebff820cf6934c928231>>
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
export type waitForMountableVFolderQuery$variables = {
  anyFilter: ScopedVFolderFilter;
  mountableFilter: ScopedVFolderFilter;
  scope: VFolderScope;
};
export type waitForMountableVFolderQuery$data = {
  readonly current: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly state: VFolderState;
    }>;
  };
  readonly mountable: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type waitForMountableVFolderQuery = {
  response: waitForMountableVFolderQuery$data;
  variables: waitForMountableVFolderQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "anyFilter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "mountableFilter"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v4 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v5 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "mountableFilter"
  },
  (v3/*: any*/),
  (v4/*: any*/)
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v7 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "anyFilter"
  },
  (v3/*: any*/),
  (v4/*: any*/)
],
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "waitForMountableVFolderQuery",
    "selections": [
      {
        "alias": "mountable",
        "args": (v5/*: any*/),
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
              (v6/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": "current",
        "args": (v7/*: any*/),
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
              (v6/*: any*/),
              (v8/*: any*/)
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
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "waitForMountableVFolderQuery",
    "selections": [
      {
        "alias": "mountable",
        "args": (v5/*: any*/),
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
              (v6/*: any*/),
              (v9/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": "current",
        "args": (v7/*: any*/),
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
              (v6/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "1b3cf15226122238dced591e87a7f4a9",
    "id": null,
    "metadata": {},
    "name": "waitForMountableVFolderQuery",
    "operationKind": "query",
    "text": "query waitForMountableVFolderQuery(\n  $scope: VFolderScope!\n  $mountableFilter: ScopedVFolderFilter!\n  $anyFilter: ScopedVFolderFilter!\n) {\n  mountable: scopedVFolders(scope: $scope, filter: $mountableFilter, limit: 1) {\n    items {\n      entityId\n      id\n    }\n  }\n  current: scopedVFolders(scope: $scope, filter: $anyFilter, limit: 1) {\n    items {\n      entityId\n      state\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2914044d4b5ea7d9bdab5daae1244708";

export default node;
