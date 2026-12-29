/**
 * @generated SignedSource<<fb90aa7c2f52c4457804d0725e65fe87>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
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
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type ClusterModeEnumFilter = {
  equals?: ClusterMode | null | undefined;
  in?: ReadonlyArray<ClusterMode> | null | undefined;
  notEquals?: ClusterMode | null | undefined;
  notIn?: ReadonlyArray<ClusterMode> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type DeploymentRevisionOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  revisionNumber?: OrderDirection | null | undefined;
};
export type DeploymentRevisionHistoryTabListQuery$variables = {
  deploymentId: string;
  filter?: DeploymentRevisionFilter | null | undefined;
  isModelDeployment: boolean;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<DeploymentRevisionOrderBy> | null | undefined;
};
export type DeploymentRevisionHistoryTabListQuery$data = {
  readonly deployment: {
    readonly currentRevision: {
      readonly fieldId: string;
    } | null | undefined;
    readonly currentRevisionId: string | null | undefined;
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly clusterMode: ClusterMode;
        readonly clusterSize: number;
        readonly createdAt: string;
        readonly fieldId: string;
        readonly id: string;
        readonly image: {
          readonly architecture: string;
          readonly id: string;
          readonly name: string;
        } | null | undefined;
        readonly revisionNumber: number;
        readonly startupCommand: string | null | undefined;
        readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision" | "GeneralDeploymentModal_revision">;
      }>;
      readonly totalCount: number;
    };
    readonly targetRevisionId: string | null | undefined;
  } | null | undefined;
  readonly modelDeployment?: {
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly deploymentRevisionId: string | null | undefined;
        readonly fieldId: string;
        readonly modelDefinitionOverride: unknown | null | undefined;
        readonly modelMountConfig: {
          readonly vfolder: {
            readonly entityId: string;
            readonly name: string;
          } | null | undefined;
          readonly vfolderId: string | null | undefined;
        };
        readonly revisionPreset: {
          readonly name: string;
        } | null | undefined;
        readonly runtimeVariant: {
          readonly name: string;
        } | null | undefined;
        readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_revisionSource" | "DeploymentRevisionCompareDrawer_modelRevision" | "DeploymentRevisionDetail_modelRevision">;
      }>;
    };
  } | null | undefined;
};
export type DeploymentRevisionHistoryTabListQuery = {
  response: DeploymentRevisionHistoryTabListQuery$data;
  variables: DeploymentRevisionHistoryTabListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isModelDeployment"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v6 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "deploymentId"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "currentRevisionId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetRevisionId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v10 = [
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
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterMode",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterSize",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startupCommand",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "image",
  "plural": false,
  "selections": [
    (v12/*: any*/),
    (v18/*: any*/),
    (v19/*: any*/)
  ],
  "storageKey": null
},
v21 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "deploymentRevisionId",
  "storageKey": null
},
v23 = [
  (v18/*: any*/)
],
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelDefinitionOverride",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v29 = {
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
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceOpts",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "environ",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionMount",
  "kind": "LinkedField",
  "name": "mounts",
  "plural": true,
  "selections": [
    (v25/*: any*/),
    (v32/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "mountPermission",
      "storageKey": null
    },
    (v33/*: any*/)
  ],
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v36 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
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
    "name": "DeploymentRevisionHistoryTabListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          (v8/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v9/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v10/*: any*/),
            "concreteType": "DeploymentRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  (v9/*: any*/),
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v20/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "DeploymentRevisionDetail_revision"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "GeneralDeploymentModal_revision"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "condition": "isModelDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "modelDeployment",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v21/*: any*/),
                "concreteType": "ModelRevisionPage",
                "kind": "LinkedField",
                "name": "revisions",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v9/*: any*/),
                      (v22/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "RuntimeVariant",
                        "kind": "LinkedField",
                        "name": "runtimeVariant",
                        "plural": false,
                        "selections": (v23/*: any*/),
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "DeploymentRevisionPreset",
                        "kind": "LinkedField",
                        "name": "revisionPreset",
                        "plural": false,
                        "selections": (v23/*: any*/),
                        "storageKey": null
                      },
                      (v24/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelMountConfig",
                        "kind": "LinkedField",
                        "name": "modelMountConfig",
                        "plural": false,
                        "selections": [
                          (v25/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": [
                              (v26/*: any*/),
                              (v18/*: any*/)
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      },
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "DeploymentRevisionDetail_modelRevision"
                      },
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "DeploymentRevisionCompareDrawer_modelRevision"
                      },
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "DeploymentAddRevisionModal_revisionSource"
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:100)"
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
      (v0/*: any*/),
      (v1/*: any*/),
      (v5/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentRevisionHistoryTabListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          (v8/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v9/*: any*/),
              (v12/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v10/*: any*/),
            "concreteType": "DeploymentRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  (v9/*: any*/),
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v12/*: any*/),
                      (v18/*: any*/),
                      (v19/*: any*/),
                      (v26/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "tag",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ImageLabel",
                        "kind": "LinkedField",
                        "name": "labels",
                        "plural": true,
                        "selections": [
                          (v27/*: any*/),
                          (v28/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "registryHost",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "image",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v29/*: any*/),
                  (v30/*: any*/),
                  (v31/*: any*/),
                  (v34/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "imageId",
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
                      (v35/*: any*/),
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
                    "concreteType": "DeploymentHealthCheck",
                    "kind": "LinkedField",
                    "name": "healthCheck",
                    "plural": false,
                    "selections": [
                      (v35/*: any*/),
                      (v36/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "interval",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "maxRetries",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "initialDelay",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "maxWaitTime",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "expectedStatusCode",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "DeploymentMetricsEndpoint",
                    "kind": "LinkedField",
                    "name": "metricsEndpoint",
                    "plural": false,
                    "selections": [
                      (v35/*: any*/),
                      (v36/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "bootstrapScript",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "callbackUrl",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "terminationGracePeriod",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v12/*: any*/)
        ],
        "storageKey": null
      },
      {
        "condition": "isModelDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "modelDeployment",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v21/*: any*/),
                "concreteType": "ModelRevisionPage",
                "kind": "LinkedField",
                "name": "revisions",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v9/*: any*/),
                      (v22/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "RuntimeVariant",
                        "kind": "LinkedField",
                        "name": "runtimeVariant",
                        "plural": false,
                        "selections": [
                          (v18/*: any*/),
                          (v12/*: any*/),
                          {
                            "alias": null,
                            "args": (v21/*: any*/),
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
                                  (v26/*: any*/),
                                  (v18/*: any*/),
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "displayName",
                                    "storageKey": null
                                  },
                                  (v27/*: any*/),
                                  (v12/*: any*/)
                                ],
                                "storageKey": null
                              }
                            ],
                            "storageKey": "presets(limit:100)"
                          },
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "readsVfolderConfigFiles",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "DeploymentRevisionPreset",
                        "kind": "LinkedField",
                        "name": "revisionPreset",
                        "plural": false,
                        "selections": [
                          (v18/*: any*/),
                          (v12/*: any*/)
                        ],
                        "storageKey": null
                      },
                      (v24/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelMountConfig",
                        "kind": "LinkedField",
                        "name": "modelMountConfig",
                        "plural": false,
                        "selections": [
                          (v25/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": [
                              (v26/*: any*/),
                              (v18/*: any*/),
                              (v12/*: any*/)
                            ],
                            "storageKey": null
                          },
                          (v32/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "definitionPath",
                            "storageKey": null
                          },
                          (v33/*: any*/)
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
                          (v27/*: any*/),
                          (v28/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "revisionPresetId",
                        "storageKey": null
                      },
                      (v15/*: any*/),
                      (v16/*: any*/),
                      (v30/*: any*/),
                      (v29/*: any*/),
                      (v34/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "runtimeVariantId",
                        "storageKey": null
                      },
                      (v31/*: any*/),
                      (v20/*: any*/),
                      (v12/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:100)"
              },
              (v12/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "33a8a92a484320e81a8e0ebb3bc1b8da",
    "id": null,
    "metadata": {},
    "name": "DeploymentRevisionHistoryTabListQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionHistoryTabListQuery(\n  $deploymentId: UUID!\n  $filter: DeploymentRevisionFilter\n  $orderBy: [DeploymentRevisionOrderBy!]\n  $limit: Int\n  $offset: Int\n  $isModelDeployment: Boolean!\n) {\n  deployment(id: $deploymentId) {\n    currentRevisionId\n    targetRevisionId\n    currentRevision {\n      fieldId\n      id\n    }\n    revisions(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        id\n        fieldId\n        revisionNumber\n        createdAt\n        clusterMode\n        clusterSize\n        startupCommand\n        image {\n          id\n          name\n          architecture\n        }\n        ...DeploymentRevisionDetail_revision\n        ...GeneralDeploymentModal_revision\n      }\n    }\n    id\n  }\n  modelDeployment(id: $deploymentId) @include(if: $isModelDeployment) {\n    revisions(limit: 100) {\n      items {\n        fieldId\n        deploymentRevisionId\n        runtimeVariant {\n          name\n          id\n        }\n        revisionPreset {\n          name\n          id\n        }\n        modelDefinitionOverride\n        modelMountConfig {\n          vfolderId\n          vfolder {\n            entityId\n            name\n            id\n          }\n        }\n        ...DeploymentRevisionDetail_modelRevision\n        ...DeploymentRevisionCompareDrawer_modelRevision\n        ...DeploymentAddRevisionModal_revisionSource\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinitionOverride\n  image {\n    id\n    name\n    architecture\n  }\n}\n\nfragment DeploymentRevisionCompareDrawer_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n"
  }
};
})();

(node as any).hash = "e0963a28a81d7ba42c2a99928e807a79";

export default node;
