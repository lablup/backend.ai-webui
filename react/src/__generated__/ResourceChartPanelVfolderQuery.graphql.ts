/**
 * @generated SignedSource<<fd9d2e941e5a38dabad4701f5bd7c346>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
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
export type ResourceChartPanelVfolderQuery$variables = {
  c0?: ScopedVFolderFilter | null | undefined;
  c0On: boolean;
  c1?: ScopedVFolderFilter | null | undefined;
  c1On: boolean;
  c2?: ScopedVFolderFilter | null | undefined;
  c2On: boolean;
  c3?: ScopedVFolderFilter | null | undefined;
  c3On: boolean;
  c4?: ScopedVFolderFilter | null | undefined;
  c4On: boolean;
  c5?: ScopedVFolderFilter | null | undefined;
  c5On: boolean;
  c6?: ScopedVFolderFilter | null | undefined;
  c6On: boolean;
  c7?: ScopedVFolderFilter | null | undefined;
  c7On: boolean;
  scope: VFolderScope;
};
export type ResourceChartPanelVfolderQuery$data = {
  readonly c0?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c1?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c2?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c3?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c4?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c5?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c6?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c7?: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type ResourceChartPanelVfolderQuery = {
  response: ResourceChartPanelVfolderQuery$data;
  variables: ResourceChartPanelVfolderQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c0"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c0On"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c1"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c1On"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c2"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c2On"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c3"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c3On"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c4"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c4On"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c5"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c5On"
},
v12 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c6"
},
v13 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c6On"
},
v14 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c7"
},
v15 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c7On"
},
v16 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v17 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v18 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v19 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v20 = {
  "alias": "c0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c0"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v21 = {
  "alias": "c1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c1"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v22 = {
  "alias": "c2",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c2"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v23 = {
  "alias": "c3",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c3"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v24 = {
  "alias": "c4",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c4"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v25 = {
  "alias": "c5",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c5"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v26 = {
  "alias": "c6",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c6"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v27 = {
  "alias": "c7",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c7"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v19/*: any*/),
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
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/),
      (v16/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceChartPanelVfolderQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v20/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v21/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v22/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v23/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v24/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v25/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v26/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v27/*: any*/),
            "to": "RESULT"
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
      (v16/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/)
    ],
    "kind": "Operation",
    "name": "ResourceChartPanelVfolderQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v20/*: any*/)
        ]
      },
      {
        "condition": "c1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v21/*: any*/)
        ]
      },
      {
        "condition": "c2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v22/*: any*/)
        ]
      },
      {
        "condition": "c3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v23/*: any*/)
        ]
      },
      {
        "condition": "c4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v24/*: any*/)
        ]
      },
      {
        "condition": "c5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v25/*: any*/)
        ]
      },
      {
        "condition": "c6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v26/*: any*/)
        ]
      },
      {
        "condition": "c7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v27/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "ca53f9d9fe376d9bb7a111c34caf5813",
    "id": null,
    "metadata": {},
    "name": "ResourceChartPanelVfolderQuery",
    "operationKind": "query",
    "text": "query ResourceChartPanelVfolderQuery(\n  $scope: VFolderScope!\n  $c0: ScopedVFolderFilter\n  $c0On: Boolean!\n  $c1: ScopedVFolderFilter\n  $c1On: Boolean!\n  $c2: ScopedVFolderFilter\n  $c2On: Boolean!\n  $c3: ScopedVFolderFilter\n  $c3On: Boolean!\n  $c4: ScopedVFolderFilter\n  $c4On: Boolean!\n  $c5: ScopedVFolderFilter\n  $c5On: Boolean!\n  $c6: ScopedVFolderFilter\n  $c6On: Boolean!\n  $c7: ScopedVFolderFilter\n  $c7On: Boolean!\n) {\n  c0: scopedVFolders(scope: $scope, filter: $c0, limit: 1) @include(if: $c0On) {\n    totalCount\n  }\n  c1: scopedVFolders(scope: $scope, filter: $c1, limit: 1) @include(if: $c1On) {\n    totalCount\n  }\n  c2: scopedVFolders(scope: $scope, filter: $c2, limit: 1) @include(if: $c2On) {\n    totalCount\n  }\n  c3: scopedVFolders(scope: $scope, filter: $c3, limit: 1) @include(if: $c3On) {\n    totalCount\n  }\n  c4: scopedVFolders(scope: $scope, filter: $c4, limit: 1) @include(if: $c4On) {\n    totalCount\n  }\n  c5: scopedVFolders(scope: $scope, filter: $c5, limit: 1) @include(if: $c5On) {\n    totalCount\n  }\n  c6: scopedVFolders(scope: $scope, filter: $c6, limit: 1) @include(if: $c6On) {\n    totalCount\n  }\n  c7: scopedVFolders(scope: $scope, filter: $c7, limit: 1) @include(if: $c7On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "3fea75aa6f752893ffd53af2e9b881a1";

export default node;
