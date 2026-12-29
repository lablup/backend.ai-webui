/**
 * @generated SignedSource<<2f2a33f8ce7e51d6d4636c05a5fafb66>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ReplicaState = "CREATING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type ReplicaTraffic = "ACTIVE" | "INACTIVE" | "%future added value";
export type DeploymentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ModelDeploymentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedDeploymentFilter = {
  AND?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedDeploymentFilter> | null | undefined;
  agents?: DeploymentAgentRelationFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  desiredReplicaCount?: IntFilter | null | undefined;
  desiredState?: DeploymentDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  managedBy?: DeploymentManagerEnumFilter | null | undefined;
  name?: StringFilter | null | undefined;
  openToPublic?: boolean | null | undefined;
  ownerId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaCount?: IntFilter | null | undefined;
  replicas?: ReplicaRelationFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  revisions?: DeploymentRevisionRelationFilter | null | undefined;
  state?: DeploymentStateEnumFilter | null | undefined;
  strategy?: StringFilter | null | undefined;
  tags?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  url?: StringFilter | null | undefined;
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
export type DeploymentDesiredStateEnumFilter = {
  equals?: DeploymentDesiredState | null | undefined;
  in?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
  notEquals?: DeploymentDesiredState | null | undefined;
  notIn?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
};
export type DeploymentStateEnumFilter = {
  equals?: DeploymentState | null | undefined;
  in?: ReadonlyArray<DeploymentState> | null | undefined;
  notEquals?: DeploymentState | null | undefined;
  notIn?: ReadonlyArray<DeploymentState> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type DeploymentManagerEnumFilter = {
  equals?: DeploymentManager | null | undefined;
  in?: ReadonlyArray<DeploymentManager> | null | undefined;
  notEquals?: DeploymentManager | null | undefined;
  notIn?: ReadonlyArray<DeploymentManager> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type DeploymentRevisionRelationFilter = {
  every?: DeploymentRevisionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DeploymentRevisionFilter | null | undefined;
  some?: DeploymentRevisionFilter | null | undefined;
};
export type DeploymentRevisionFilter = {
  clusterMode?: ClusterModeEnumFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  imageId?: UUIDFilter | null | undefined;
  modelVfolderId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  revisionNumber?: IntFilter | null | undefined;
  revisionPresetId?: UUIDFilter | null | undefined;
  runtimeVariantId?: UUIDFilter | null | undefined;
};
export type ClusterModeEnumFilter = {
  equals?: ClusterMode | null | undefined;
  in?: ReadonlyArray<ClusterMode> | null | undefined;
  notEquals?: ClusterMode | null | undefined;
  notIn?: ReadonlyArray<ClusterMode> | null | undefined;
};
export type ReplicaRelationFilter = {
  every?: ReplicaFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ReplicaFilter | null | undefined;
  some?: ReplicaFilter | null | undefined;
};
export type ReplicaFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  healthState?: StringFilter | null | undefined;
  replicaGroupId?: UUIDFilter | null | undefined;
  revisionId?: UUIDFilter | null | undefined;
  sessionId?: UUIDFilter | null | undefined;
  state?: ReplicaStateEnumFilter | null | undefined;
  traffic?: ReplicaTrafficEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type ReplicaStateEnumFilter = {
  equals?: ReplicaState | null | undefined;
  in?: ReadonlyArray<ReplicaState> | null | undefined;
  notEquals?: ReplicaState | null | undefined;
  notIn?: ReadonlyArray<ReplicaState> | null | undefined;
};
export type ReplicaTrafficEnumFilter = {
  equals?: ReplicaTraffic | null | undefined;
  in?: ReadonlyArray<ReplicaTraffic> | null | undefined;
  notEquals?: ReplicaTraffic | null | undefined;
  notIn?: ReadonlyArray<ReplicaTraffic> | null | undefined;
};
export type DeploymentAgentRelationFilter = {
  every?: DeploymentAgentFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DeploymentAgentFilter | null | undefined;
  some?: DeploymentAgentFilter | null | undefined;
};
export type DeploymentAgentFilter = {
  agentId?: UUIDFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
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
export type ScopedModelDeploymentFilter = {
  AND?: ReadonlyArray<ScopedModelDeploymentFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedModelDeploymentFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedModelDeploymentFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  currentRevision?: ModelRevisionRelationFilter | null | undefined;
  desiredReplicaCount?: IntFilter | null | undefined;
  desiredState?: DeploymentDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  openToPublic?: boolean | null | undefined;
  ownerId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaCount?: IntFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  state?: DeploymentStateEnumFilter | null | undefined;
  strategy?: StringFilter | null | undefined;
  tags?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  url?: StringFilter | null | undefined;
};
export type ModelRevisionRelationFilter = {
  every?: ModelRevisionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ModelRevisionFilter | null | undefined;
  some?: ModelRevisionFilter | null | undefined;
};
export type ModelRevisionFilter = {
  modelVfolderId?: UUIDFilter | null | undefined;
  runtimeVariantId?: UUIDFilter | null | undefined;
};
export type DeploymentOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  terminatedAt?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ModelDeploymentOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  terminatedAt?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type DeploymentListPageQuery$variables = {
  filter?: ScopedDeploymentFilter | null | undefined;
  isModel: boolean;
  limit?: number | null | undefined;
  modelFilter?: ScopedModelDeploymentFilter | null | undefined;
  modelOrderBy?: ReadonlyArray<ModelDeploymentOrderBy> | null | undefined;
  modelScope: ModelDeploymentScope;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<DeploymentOrderBy> | null | undefined;
  scope: DeploymentScope;
};
export type DeploymentListPageQuery$data = {
  readonly scopedDeployments?: {
    readonly items: ReadonlyArray<{
      readonly currentRevision: {
        readonly id: string;
        readonly revisionNumber: number;
        readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
      } | null | undefined;
      readonly desiredState: DeploymentDesiredState;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly state: DeploymentState;
      readonly targetRevisionId: string | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodesFragment" | "DeploymentSettingModal_deployment" | "WebMCPDeploymentTools_deployments">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedModelDeployments?: {
    readonly items: ReadonlyArray<{
      readonly currentRevision: {
        readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_modelRevision">;
      } | null | undefined;
      readonly deployment: {
        readonly currentRevision: {
          readonly id: string;
          readonly revisionNumber: number;
          readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
        } | null | undefined;
        readonly desiredState: DeploymentDesiredState;
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
        readonly state: DeploymentState;
        readonly targetRevisionId: string | null | undefined;
        readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodesFragment" | "DeploymentSettingModal_deployment" | "WebMCPDeploymentTools_deployments">;
      } | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodes_modelDeployments">;
    }>;
    readonly totalCount: number;
  };
};
export type DeploymentListPageQuery = {
  response: DeploymentListPageQuery$data;
  variables: DeploymentListPageQuery$variables;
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
  "name": "isModel"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "modelFilter"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "modelOrderBy"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "modelScope"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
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
v11 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "modelFilter"
  },
  (v9/*: any*/),
  (v10/*: any*/),
  {
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "modelOrderBy"
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "modelScope"
  }
],
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetRevisionId",
  "storageKey": null
},
v19 = {
  "args": null,
  "kind": "FragmentSpread",
  "name": "DeploymentSettingModal_deployment"
},
v20 = {
  "args": null,
  "kind": "FragmentSpread",
  "name": "WebMCPDeploymentTools_deployments"
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": [
    (v13/*: any*/),
    (v21/*: any*/),
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentRevisionDetail_revision"
    }
  ],
  "storageKey": null
},
v23 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  (v9/*: any*/),
  (v10/*: any*/),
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
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v27 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "currentRevisionId",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "replicaCount",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredReplicaCount",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "updatedAt",
  "storageKey": null
},
v35 = [
  (v13/*: any*/),
  (v15/*: any*/)
],
v36 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceGroup",
  "kind": "LinkedField",
  "name": "resourceGroup",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v37 = {
  "alias": "runningReplicas",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "RUNNING"
        }
      }
    }
  ],
  "concreteType": "ReplicaPage",
  "kind": "LinkedField",
  "name": "replicas",
  "plural": false,
  "selections": [
    (v12/*: any*/)
  ],
  "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}})"
},
v38 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v39 = {
  "alias": null,
  "args": null,
  "concreteType": "Project",
  "kind": "LinkedField",
  "name": "project",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v40 = {
  "alias": null,
  "args": null,
  "concreteType": "Domain",
  "kind": "LinkedField",
  "name": "domain",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v41 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v42 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "openToPublic",
  "storageKey": null
},
v43 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "strategy",
  "storageKey": null
},
v44 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v45 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
},
v46 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v47 = {
  "alias": null,
  "args": null,
  "concreteType": "ImageLabel",
  "kind": "LinkedField",
  "name": "labels",
  "plural": true,
  "selections": [
    (v28/*: any*/),
    (v29/*: any*/)
  ],
  "storageKey": null
},
v48 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": [
    (v13/*: any*/),
    (v21/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelMountConfig",
      "kind": "LinkedField",
      "name": "modelMountConfig",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "VFolder",
          "kind": "LinkedField",
          "name": "vfolder",
          "plural": false,
          "selections": (v35/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    (v44/*: any*/),
    (v33/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterMode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterSize",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "resourceSlots",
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceOpts",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "environ",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevisionMount",
      "kind": "LinkedField",
      "name": "mounts",
      "plural": true,
      "selections": [
        (v24/*: any*/),
        (v25/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mountPermission",
          "storageKey": null
        },
        (v26/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Image",
      "kind": "LinkedField",
      "name": "image",
      "plural": false,
      "selections": [
        (v13/*: any*/),
        (v14/*: any*/),
        (v15/*: any*/),
        (v45/*: any*/),
        (v46/*: any*/),
        (v47/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v49 = {
  "alias": null,
  "args": [
    (v27/*: any*/),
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
        (v28/*: any*/),
        (v29/*: any*/),
        (v13/*: any*/),
        (v44/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
},
v50 = {
  "alias": null,
  "args": null,
  "concreteType": "User",
  "kind": "LinkedField",
  "name": "creator",
  "plural": false,
  "selections": [
    (v13/*: any*/),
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
    }
  ],
  "storageKey": null
},
v51 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tags",
  "storageKey": null
},
v52 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "managedBy",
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
      (v8/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentListPageQuery",
    "selections": [
      {
        "condition": "isModel",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "ModelDeploymentPage",
            "kind": "LinkedField",
            "name": "scopedModelDeployments",
            "plural": false,
            "selections": [
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDeployment",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIModelDeploymentNodes_modelDeployments"
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "currentRevision",
                    "plural": false,
                    "selections": [
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "DeploymentRevisionDetail_modelRevision"
                      }
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Deployment",
                    "kind": "LinkedField",
                    "name": "deployment",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      (v14/*: any*/),
                      (v15/*: any*/),
                      (v16/*: any*/),
                      (v17/*: any*/),
                      (v18/*: any*/),
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "BAIModelDeploymentNodesFragment"
                      },
                      (v19/*: any*/),
                      (v20/*: any*/),
                      (v22/*: any*/)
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
      {
        "condition": "isModel",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v23/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "scopedDeployments",
            "plural": false,
            "selections": [
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Deployment",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  {
                    "args": [
                      {
                        "kind": "Literal",
                        "name": "withImage",
                        "value": true
                      }
                    ],
                    "kind": "FragmentSpread",
                    "name": "BAIModelDeploymentNodesFragment"
                  },
                  (v19/*: any*/),
                  (v20/*: any*/),
                  (v22/*: any*/)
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
      (v1/*: any*/),
      (v8/*: any*/),
      (v5/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v7/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentListPageQuery",
    "selections": [
      {
        "condition": "isModel",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "ModelDeploymentPage",
            "kind": "LinkedField",
            "name": "scopedModelDeployments",
            "plural": false,
            "selections": [
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDeployment",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v14/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "currentRevision",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelMountConfig",
                        "kind": "LinkedField",
                        "name": "modelMountConfig",
                        "plural": false,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": [
                              (v13/*: any*/),
                              (v15/*: any*/),
                              (v14/*: any*/)
                            ],
                            "storageKey": null
                          },
                          (v24/*: any*/),
                          (v25/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "definitionPath",
                            "storageKey": null
                          },
                          (v26/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "RuntimeVariant",
                        "kind": "LinkedField",
                        "name": "runtimeVariant",
                        "plural": false,
                        "selections": [
                          (v13/*: any*/),
                          (v15/*: any*/),
                          {
                            "alias": null,
                            "args": [
                              (v27/*: any*/)
                            ],
                            "concreteType": "RuntimeVariantPresetPage",
                            "kind": "LinkedField",
                            "name": "presets",
                            "plural": false,
                            "selections": [
                              {
                                "alias": null,
                                "args": null,
                                "concreteType": "RuntimeVariantPreset",
                                "kind": "LinkedField",
                                "name": "items",
                                "plural": true,
                                "selections": [
                                  (v14/*: any*/),
                                  (v15/*: any*/),
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "displayName",
                                    "storageKey": null
                                  },
                                  (v28/*: any*/),
                                  (v13/*: any*/)
                                ],
                                "storageKey": null
                              }
                            ],
                            "storageKey": "presets(limit:100)"
                          }
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "DeploymentRevisionPresetValue",
                        "kind": "LinkedField",
                        "name": "presetValues",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "runtimeVariantPresetId",
                            "storageKey": null
                          },
                          (v28/*: any*/),
                          (v29/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "modelDefinitionOverride",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Deployment",
                    "kind": "LinkedField",
                    "name": "deployment",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      (v14/*: any*/),
                      (v15/*: any*/),
                      (v16/*: any*/),
                      (v17/*: any*/),
                      (v18/*: any*/),
                      (v30/*: any*/),
                      (v31/*: any*/),
                      (v32/*: any*/),
                      (v33/*: any*/),
                      (v34/*: any*/),
                      (v36/*: any*/),
                      (v37/*: any*/),
                      (v38/*: any*/),
                      (v39/*: any*/),
                      (v40/*: any*/),
                      (v41/*: any*/),
                      (v42/*: any*/),
                      (v43/*: any*/),
                      (v48/*: any*/),
                      (v49/*: any*/),
                      (v50/*: any*/),
                      (v51/*: any*/),
                      (v52/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v13/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isModel",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v23/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "scopedDeployments",
            "plural": false,
            "selections": [
              (v12/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Deployment",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v30/*: any*/),
                  (v31/*: any*/),
                  (v32/*: any*/),
                  (v33/*: any*/),
                  (v34/*: any*/),
                  (v36/*: any*/),
                  (v37/*: any*/),
                  (v38/*: any*/),
                  (v39/*: any*/),
                  (v40/*: any*/),
                  (v41/*: any*/),
                  (v42/*: any*/),
                  (v43/*: any*/),
                  {
                    "alias": "servingRevision",
                    "args": null,
                    "concreteType": "DeploymentRevision",
                    "kind": "LinkedField",
                    "name": "currentRevision",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Image",
                        "kind": "LinkedField",
                        "name": "image",
                        "plural": false,
                        "selections": [
                          (v13/*: any*/),
                          (v15/*: any*/),
                          (v45/*: any*/),
                          (v46/*: any*/),
                          (v47/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "DeploymentRevisionPort",
                        "kind": "LinkedField",
                        "name": "ports",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "port",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v48/*: any*/),
                  (v49/*: any*/),
                  (v50/*: any*/),
                  (v51/*: any*/),
                  (v52/*: any*/)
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
    "cacheID": "5ef7a5d158783b289fd107a6fe02db60",
    "id": null,
    "metadata": {},
    "name": "DeploymentListPageQuery",
    "operationKind": "query",
    "text": "query DeploymentListPageQuery(\n  $isModel: Boolean!\n  $scope: DeploymentScope!\n  $modelScope: ModelDeploymentScope!\n  $filter: ScopedDeploymentFilter\n  $modelFilter: ScopedModelDeploymentFilter\n  $orderBy: [DeploymentOrderBy!]\n  $modelOrderBy: [ModelDeploymentOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  scopedModelDeployments(scope: $modelScope, filter: $modelFilter, orderBy: $modelOrderBy, limit: $limit, offset: $offset) @include(if: $isModel) {\n    totalCount\n    items {\n      ...BAIModelDeploymentNodes_modelDeployments\n      currentRevision {\n        ...DeploymentRevisionDetail_modelRevision\n        id\n      }\n      deployment {\n        id\n        entityId\n        name\n        state\n        desiredState\n        targetRevisionId\n        ...BAIModelDeploymentNodesFragment\n        ...DeploymentSettingModal_deployment\n        ...WebMCPDeploymentTools_deployments\n        currentRevision {\n          id\n          revisionNumber\n          ...DeploymentRevisionDetail_revision\n        }\n      }\n      id\n    }\n  }\n  scopedDeployments(scope: $scope, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) @skip(if: $isModel) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      state\n      desiredState\n      targetRevisionId\n      ...BAIModelDeploymentNodesFragment_1TekVt\n      ...DeploymentSettingModal_deployment\n      ...WebMCPDeploymentTools_deployments\n      currentRevision {\n        id\n        revisionNumber\n        ...DeploymentRevisionDetail_revision\n      }\n    }\n  }\n}\n\nfragment BAIDeploymentOwnerInfo_deployment on Deployment {\n  id\n  creator {\n    id\n    email\n    username\n    fullName\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment BAIModelDeploymentNodesFragment on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  currentRevisionId\n  replicaCount\n  desiredReplicaCount\n  createdAt\n  updatedAt\n  resourceGroup {\n    id\n    name\n  }\n  runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n    totalCount\n  }\n  projectId\n  project {\n    id\n    name\n  }\n  domain {\n    id\n    name\n  }\n  url\n  openToPublic\n  strategy\n  currentRevision {\n    id\n    revisionNumber\n    modelMountConfig {\n      vfolder {\n        id\n        name\n      }\n    }\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...BAIDeploymentOwnerInfo_deployment\n}\n\nfragment BAIModelDeploymentNodesFragment_1TekVt on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  currentRevisionId\n  replicaCount\n  desiredReplicaCount\n  createdAt\n  updatedAt\n  resourceGroup {\n    id\n    name\n  }\n  runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n    totalCount\n  }\n  projectId\n  project {\n    id\n    name\n  }\n  domain {\n    id\n    name\n  }\n  url\n  openToPublic\n  strategy\n  servingRevision: currentRevision {\n    id\n    image {\n      id\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n    ports {\n      port\n    }\n  }\n  currentRevision {\n    id\n    revisionNumber\n    modelMountConfig {\n      vfolder {\n        id\n        name\n      }\n    }\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...BAIDeploymentOwnerInfo_deployment\n}\n\nfragment BAIModelDeploymentNodes_modelDeployments on ModelDeployment {\n  entityId\n  currentRevision {\n    id\n    modelMountConfig {\n      vfolder {\n        id\n        name\n      }\n    }\n    runtimeVariant {\n      id\n      name\n    }\n  }\n}\n\nfragment DeploymentRevisionDetail_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n\nfragment DeploymentSettingModal_deployment on Deployment {\n  id\n  entityId\n  name\n  tags\n  openToPublic\n  replicaCount\n  desiredReplicaCount\n  managedBy\n  resourceGroup {\n    id\n    name\n  }\n}\n\nfragment WebMCPDeploymentTools_deployments on Deployment {\n  entityId\n  name\n  state\n  createdAt\n  updatedAt\n  url\n  openToPublic\n  replicaCount\n  desiredReplicaCount\n  resourceGroup {\n    name\n    id\n  }\n  runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n    totalCount\n  }\n  currentRevision {\n    revisionNumber\n    modelMountConfig {\n      vfolder {\n        name\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ce915b79bee328659b127f534b10e589";

export default node;
