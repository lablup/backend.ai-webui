/**
 * @generated SignedSource<<6f7182c58bacab5f9fd4a5a4f0893f94>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentCurrentRevisionTabTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentCurrentRevisionTabTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentCurrentRevisionTab_deployment">;
  } | null | undefined;
};
export type DeploymentCurrentRevisionTabTestQuery = {
  response: DeploymentCurrentRevisionTabTestQuery$data;
  variables: DeploymentCurrentRevisionTabTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment-0000"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "size",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mode",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "AllocatedResourceSlot",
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
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v10 = [
  (v8/*: any*/),
  (v9/*: any*/)
],
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceConfig",
  "kind": "LinkedField",
  "name": "resourceConfig",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceOpts",
      "kind": "LinkedField",
      "name": "resourceOpts",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceOptsEntry",
          "kind": "LinkedField",
          "name": "entries",
          "plural": true,
          "selections": (v10/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v12 = [
  (v8/*: any*/),
  (v1/*: any*/)
],
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "inferenceRuntimeConfig",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "concreteType": "EnvironmentVariables",
  "kind": "LinkedField",
  "name": "environ",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "EnvironmentVariableEntry",
      "kind": "LinkedField",
      "name": "entries",
      "plural": true,
      "selections": (v10/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "concreteType": "RuntimeVariantPresetValue",
  "kind": "LinkedField",
  "name": "runtimeVariantPresetValues",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "presetId",
      "storageKey": null
    },
    (v9/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "RuntimeVariantPreset",
      "kind": "LinkedField",
      "name": "preset",
      "plural": false,
      "selections": [
        (v8/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "displayName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "PresetTargetSpec",
          "kind": "LinkedField",
          "name": "targetSpec",
          "plural": false,
          "selections": [
            (v15/*: any*/)
          ],
          "storageKey": null
        },
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "concreteType": "VirtualFolderNode",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v1/*: any*/),
    (v8/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "row_id",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "concreteType": "ModelMountConfig",
  "kind": "LinkedField",
  "name": "modelMountConfig",
  "plural": false,
  "selections": [
    (v17/*: any*/),
    (v18/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "definitionPath",
      "storageKey": null
    },
    (v19/*: any*/),
    (v20/*: any*/)
  ],
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPerm",
  "storageKey": null
},
v23 = [
  (v15/*: any*/),
  (v9/*: any*/)
],
v24 = {
  "alias": null,
  "args": null,
  "concreteType": "ImageV2",
  "kind": "LinkedField",
  "name": "imageV2",
  "plural": false,
  "selections": [
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageV2IdentityInfo",
      "kind": "LinkedField",
      "name": "identity",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "canonicalName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "architecture",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageV2MetadataInfo",
      "kind": "LinkedField",
      "name": "metadata",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ImageV2TagEntry",
          "kind": "LinkedField",
          "name": "tags",
          "plural": true,
          "selections": (v23/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ImageV2LabelEntry",
          "kind": "LinkedField",
          "name": "labels",
          "plural": true,
          "selections": (v23/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelPath",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "command",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startCommand",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "shell",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "concreteType": "PreStartAction",
  "kind": "LinkedField",
  "name": "preStartActions",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "action",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "args",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v32 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "initialDelay",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxRetries",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "interval",
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxWaitTime",
  "storageKey": null
},
v36 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "expectedStatusCode",
  "storageKey": null
},
v37 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelRevision"
},
v38 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ClusterConfig"
},
v39 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v40 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v41 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "DateTime"
},
v42 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ExtraVFolderMountInfo"
},
v43 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v44 = {
  "enumValues": [
    "READ_ONLY",
    "READ_WRITE",
    "RW_DELETE"
  ],
  "nullable": false,
  "plural": false,
  "type": "MountPermission"
},
v45 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "VirtualFolderNode"
},
v46 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v47 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v48 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v49 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ImageV2"
},
v50 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2IdentityInfo"
},
v51 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v52 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2MetadataInfo"
},
v53 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2LabelEntry"
},
v54 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2TagEntry"
},
v55 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelDefinition"
},
v56 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ModelConfig"
},
v57 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelServiceConfig"
},
v58 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelHealthCheck"
},
v59 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Boolean"
},
v60 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v61 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "PreStartAction"
},
v62 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v63 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "String"
},
v64 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v65 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ModelRuntimeConfig"
},
v66 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "EnvironmentVariables"
},
v67 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "EnvironmentVariableEntry"
},
v68 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v69 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariant"
},
v70 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "RuntimeVariantPresetValue"
},
v71 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariantPreset"
},
v72 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "PresetTargetSpec"
},
v73 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ResourceConfig"
},
v74 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ResourceOpts"
},
v75 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceOptsEntry"
},
v76 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "AllocatedResourceSlot"
},
v77 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentCurrentRevisionTabTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentCurrentRevisionTab_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment-0000\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentCurrentRevisionTabTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ReplicaState",
            "kind": "LinkedField",
            "name": "replicaState",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "desiredReplicaCount",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "revisionPresetId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ClusterConfig",
                "kind": "LinkedField",
                "name": "clusterConfig",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  (v6/*: any*/)
                ],
                "storageKey": null
              },
              (v7/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentRevisionPreset",
                "kind": "LinkedField",
                "name": "revisionPreset",
                "plural": false,
                "selections": (v12/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelRuntimeConfig",
                "kind": "LinkedField",
                "name": "modelRuntimeConfig",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariant",
                    "kind": "LinkedField",
                    "name": "runtimeVariant",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      (v1/*: any*/),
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
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v16/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "runtimeVariantId",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              (v21/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v22/*: any*/),
                  (v20/*: any*/),
                  (v19/*: any*/)
                ],
                "storageKey": null
              },
              (v24/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDefinition",
                "kind": "LinkedField",
                "name": "modelDefinition",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelConfig",
                    "kind": "LinkedField",
                    "name": "models",
                    "plural": true,
                    "selections": [
                      (v8/*: any*/),
                      (v25/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelServiceConfig",
                        "kind": "LinkedField",
                        "name": "service",
                        "plural": false,
                        "selections": [
                          (v26/*: any*/),
                          (v27/*: any*/),
                          (v28/*: any*/),
                          (v29/*: any*/),
                          (v30/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelHealthCheck",
                            "kind": "LinkedField",
                            "name": "healthCheck",
                            "plural": false,
                            "selections": [
                              (v31/*: any*/),
                              (v32/*: any*/),
                              (v33/*: any*/),
                              (v34/*: any*/),
                              (v35/*: any*/),
                              (v36/*: any*/),
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "enable",
                                "storageKey": null
                              }
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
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
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "deployingRevision",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ClusterConfig",
                "kind": "LinkedField",
                "name": "clusterConfig",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              (v7/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelRuntimeConfig",
                "kind": "LinkedField",
                "name": "modelRuntimeConfig",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariant",
                    "kind": "LinkedField",
                    "name": "runtimeVariant",
                    "plural": false,
                    "selections": (v12/*: any*/),
                    "storageKey": null
                  },
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v16/*: any*/)
                ],
                "storageKey": null
              },
              (v21/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v22/*: any*/),
                  (v20/*: any*/)
                ],
                "storageKey": null
              },
              (v24/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDefinition",
                "kind": "LinkedField",
                "name": "modelDefinition",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelConfig",
                    "kind": "LinkedField",
                    "name": "models",
                    "plural": true,
                    "selections": [
                      (v8/*: any*/),
                      (v25/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelServiceConfig",
                        "kind": "LinkedField",
                        "name": "service",
                        "plural": false,
                        "selections": [
                          (v26/*: any*/),
                          (v27/*: any*/),
                          (v28/*: any*/),
                          (v29/*: any*/),
                          (v30/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelHealthCheck",
                            "kind": "LinkedField",
                            "name": "healthCheck",
                            "plural": false,
                            "selections": [
                              (v31/*: any*/),
                              (v32/*: any*/),
                              (v33/*: any*/),
                              (v34/*: any*/),
                              (v35/*: any*/),
                              (v36/*: any*/)
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment-0000\")"
      }
    ]
  },
  "params": {
    "cacheID": "003a7a9401defd7e09ddd191f92d4ed3",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelDeployment"
        },
        "deployment.currentRevision": (v37/*: any*/),
        "deployment.currentRevision.clusterConfig": (v38/*: any*/),
        "deployment.currentRevision.clusterConfig.mode": (v39/*: any*/),
        "deployment.currentRevision.clusterConfig.size": (v40/*: any*/),
        "deployment.currentRevision.createdAt": (v41/*: any*/),
        "deployment.currentRevision.extraMounts": (v42/*: any*/),
        "deployment.currentRevision.extraMounts.mountDestination": (v43/*: any*/),
        "deployment.currentRevision.extraMounts.mountPerm": (v44/*: any*/),
        "deployment.currentRevision.extraMounts.subpath": (v43/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder": (v45/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.id": (v46/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.name": (v43/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.row_id": (v47/*: any*/),
        "deployment.currentRevision.extraMounts.vfolderId": (v46/*: any*/),
        "deployment.currentRevision.fieldId": (v48/*: any*/),
        "deployment.currentRevision.id": (v46/*: any*/),
        "deployment.currentRevision.imageV2": (v49/*: any*/),
        "deployment.currentRevision.imageV2.id": (v46/*: any*/),
        "deployment.currentRevision.imageV2.identity": (v50/*: any*/),
        "deployment.currentRevision.imageV2.identity.architecture": (v51/*: any*/),
        "deployment.currentRevision.imageV2.identity.canonicalName": (v51/*: any*/),
        "deployment.currentRevision.imageV2.metadata": (v52/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels": (v53/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.key": (v51/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.value": (v51/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags": (v54/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.key": (v51/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.value": (v51/*: any*/),
        "deployment.currentRevision.modelDefinition": (v55/*: any*/),
        "deployment.currentRevision.modelDefinition.models": (v56/*: any*/),
        "deployment.currentRevision.modelDefinition.models.modelPath": (v51/*: any*/),
        "deployment.currentRevision.modelDefinition.models.name": (v51/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service": (v57/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.command": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck": (v58/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.enable": (v59/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v40/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.initialDelay": (v60/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.interval": (v60/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxRetries": (v40/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v60/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.path": (v51/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.port": (v40/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions": (v61/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.action": (v51/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.args": (v62/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.shell": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.startCommand": (v63/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v64/*: any*/),
        "deployment.currentRevision.modelMountConfig.definitionPath": (v51/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v51/*: any*/),
        "deployment.currentRevision.modelMountConfig.subpath": (v43/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": (v45/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v46/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v43/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.row_id": (v47/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v46/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig": (v65/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ": (v66/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries": (v67/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.name": (v51/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.value": (v51/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v68/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant": (v69/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.id": (v46/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.name": (v51/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.readsVfolderConfigFiles": (v59/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantId": (v48/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v70/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v71/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v46/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v51/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v72/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v51/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v48/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v51/*: any*/),
        "deployment.currentRevision.resourceConfig": (v73/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts": (v74/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries": (v75/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.name": (v51/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.value": (v51/*: any*/),
        "deployment.currentRevision.resourceSlots": (v76/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v77/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v51/*: any*/),
        "deployment.currentRevision.revisionNumber": (v40/*: any*/),
        "deployment.currentRevision.revisionPreset": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DeploymentRevisionPreset"
        },
        "deployment.currentRevision.revisionPreset.id": (v46/*: any*/),
        "deployment.currentRevision.revisionPreset.name": (v51/*: any*/),
        "deployment.currentRevision.revisionPresetId": (v47/*: any*/),
        "deployment.deployingRevision": (v37/*: any*/),
        "deployment.deployingRevision.clusterConfig": (v38/*: any*/),
        "deployment.deployingRevision.clusterConfig.mode": (v39/*: any*/),
        "deployment.deployingRevision.clusterConfig.size": (v40/*: any*/),
        "deployment.deployingRevision.createdAt": (v41/*: any*/),
        "deployment.deployingRevision.extraMounts": (v42/*: any*/),
        "deployment.deployingRevision.extraMounts.mountDestination": (v43/*: any*/),
        "deployment.deployingRevision.extraMounts.mountPerm": (v44/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder": (v45/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.id": (v46/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.name": (v43/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.row_id": (v47/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolderId": (v46/*: any*/),
        "deployment.deployingRevision.fieldId": (v48/*: any*/),
        "deployment.deployingRevision.id": (v46/*: any*/),
        "deployment.deployingRevision.imageV2": (v49/*: any*/),
        "deployment.deployingRevision.imageV2.id": (v46/*: any*/),
        "deployment.deployingRevision.imageV2.identity": (v50/*: any*/),
        "deployment.deployingRevision.imageV2.identity.architecture": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.identity.canonicalName": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.metadata": (v52/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.key": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.value": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags": (v54/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.key": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.value": (v51/*: any*/),
        "deployment.deployingRevision.modelDefinition": (v55/*: any*/),
        "deployment.deployingRevision.modelDefinition.models": (v56/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.modelPath": (v51/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.name": (v51/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service": (v57/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.command": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck": (v58/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v40/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.initialDelay": (v60/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.interval": (v60/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxRetries": (v40/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v60/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.path": (v51/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.port": (v40/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions": (v61/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.action": (v51/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.args": (v62/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.shell": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.startCommand": (v63/*: any*/),
        "deployment.deployingRevision.modelMountConfig": (v64/*: any*/),
        "deployment.deployingRevision.modelMountConfig.definitionPath": (v51/*: any*/),
        "deployment.deployingRevision.modelMountConfig.mountDestination": (v51/*: any*/),
        "deployment.deployingRevision.modelMountConfig.subpath": (v43/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder": (v45/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.id": (v46/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.name": (v43/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.row_id": (v47/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolderId": (v46/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig": (v65/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ": (v66/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries": (v67/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.name": (v51/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.value": (v51/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v68/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant": (v69/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.id": (v46/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.name": (v51/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v70/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v71/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v46/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v51/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v72/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v51/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v48/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v51/*: any*/),
        "deployment.deployingRevision.resourceConfig": (v73/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts": (v74/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries": (v75/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.name": (v51/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.value": (v51/*: any*/),
        "deployment.deployingRevision.resourceSlots": (v76/*: any*/),
        "deployment.deployingRevision.resourceSlots.quantity": (v77/*: any*/),
        "deployment.deployingRevision.resourceSlots.slotName": (v51/*: any*/),
        "deployment.deployingRevision.revisionNumber": (v40/*: any*/),
        "deployment.id": (v46/*: any*/),
        "deployment.replicaState": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ReplicaState"
        },
        "deployment.replicaState.desiredReplicaCount": (v40/*: any*/)
      }
    },
    "name": "DeploymentCurrentRevisionTabTestQuery",
    "operationKind": "query",
    "text": "query DeploymentCurrentRevisionTabTestQuery {\n  deployment(id: \"deployment-0000\") {\n    ...DeploymentCurrentRevisionTab_deployment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on ImageV2 {\n  identity {\n    canonicalName\n    architecture\n  }\n  metadata {\n    tags {\n      key\n      value\n    }\n    labels {\n      key\n      value\n    }\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  id\n  revisionNumber\n  revisionPresetId\n  ...DeploymentRevisionSettingsSource_revision\n  clusterConfig {\n    mode\n    size\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  extraMounts {\n    vfolderId\n    vfolder {\n      name\n      id\n    }\n    mountDestination\n    subpath\n  }\n  modelRuntimeConfig {\n    runtimeVariantId\n    runtimeVariant {\n      name\n      readsVfolderConfigFiles\n      id\n    }\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      id\n      name\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        shell\n        startCommand\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          enable\n          path\n          maxRetries\n          initialDelay\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n  }\n}\n\nfragment DeploymentCurrentRevisionTab_deployment on ModelDeployment {\n  id\n  replicaState {\n    desiredReplicaCount\n  }\n  currentRevision {\n    id\n    fieldId\n    revisionNumber\n    createdAt\n    revisionPresetId\n    clusterConfig {\n      size\n    }\n    resourceSlots {\n      slotName\n      quantity\n    }\n    resourceConfig {\n      resourceOpts {\n        entries {\n          name\n          value\n        }\n      }\n    }\n    ...DeploymentRevisionSettingsSource_revision\n    ...DeploymentRevisionDetail_revision\n    ...DeploymentAddRevisionModal_revisionSource\n  }\n  deployingRevision {\n    id\n    fieldId\n    revisionNumber\n    ...DeploymentRevisionDetail_revision\n  }\n}\n\nfragment DeploymentRevisionDetail_revision on ModelRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterConfig {\n    mode\n    size\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  modelRuntimeConfig {\n    runtimeVariant {\n      name\n      id\n    }\n    inferenceRuntimeConfig\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        name\n        displayName\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  extraMounts {\n    vfolderId\n    mountDestination\n    mountPerm\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        startCommand\n        shell\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          path\n          initialDelay\n          maxRetries\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n}\n\nfragment DeploymentRevisionSettingsSource_revision on ModelRevision {\n  revisionPresetId\n  revisionPreset {\n    name\n    id\n  }\n}\n\nfragment FolderLink_vfolderNode on VirtualFolderNode {\n  row_id\n  name\n  ...VFolderNodeIdenticonFragment\n}\n\nfragment VFolderNodeIdenticonFragment on VirtualFolderNode {\n  id\n}\n"
  }
};
})();

(node as any).hash = "87f78987708923a2a5c7e65c9c6f6a22";

export default node;
