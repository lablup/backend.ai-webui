/**
 * @generated SignedSource<<0858d8277b31987ed348ac8fc87f2ee5>>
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
  "name": "revisionPresetId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "size",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mode",
  "storageKey": null
},
v8 = {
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
  "name": "value",
  "storageKey": null
},
v11 = [
  (v9/*: any*/),
  (v10/*: any*/)
],
v12 = {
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
          "selections": (v11/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v13 = [
  (v9/*: any*/),
  (v1/*: any*/)
],
v14 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionPreset",
  "kind": "LinkedField",
  "name": "revisionPreset",
  "plural": false,
  "selections": (v13/*: any*/),
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "inferenceRuntimeConfig",
  "storageKey": null
},
v16 = {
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
      "selections": (v11/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v18 = {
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
    (v10/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "RuntimeVariantPreset",
      "kind": "LinkedField",
      "name": "preset",
      "plural": false,
      "selections": [
        (v9/*: any*/),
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
            (v17/*: any*/)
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
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "concreteType": "VirtualFolderNode",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v1/*: any*/),
    (v9/*: any*/),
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
v23 = {
  "alias": null,
  "args": null,
  "concreteType": "ModelMountConfig",
  "kind": "LinkedField",
  "name": "modelMountConfig",
  "plural": false,
  "selections": [
    (v19/*: any*/),
    (v20/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "definitionPath",
      "storageKey": null
    },
    (v21/*: any*/),
    (v22/*: any*/)
  ],
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPerm",
  "storageKey": null
},
v25 = [
  (v17/*: any*/),
  (v10/*: any*/)
],
v26 = {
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
          "selections": (v25/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ImageV2LabelEntry",
          "kind": "LinkedField",
          "name": "labels",
          "plural": true,
          "selections": (v25/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelPath",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "command",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startCommand",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "shell",
  "storageKey": null
},
v31 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v32 = {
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
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v34 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "initialDelay",
  "storageKey": null
},
v35 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxRetries",
  "storageKey": null
},
v36 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "interval",
  "storageKey": null
},
v37 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxWaitTime",
  "storageKey": null
},
v38 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "expectedStatusCode",
  "storageKey": null
},
v39 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelRevision"
},
v40 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ClusterConfig"
},
v41 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v42 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v43 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "DateTime"
},
v44 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ExtraVFolderMountInfo"
},
v45 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v46 = {
  "enumValues": [
    "READ_ONLY",
    "READ_WRITE",
    "RW_DELETE"
  ],
  "nullable": false,
  "plural": false,
  "type": "MountPermission"
},
v47 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "VirtualFolderNode"
},
v48 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v49 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v50 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v51 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ImageV2"
},
v52 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2IdentityInfo"
},
v53 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v54 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2MetadataInfo"
},
v55 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2LabelEntry"
},
v56 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2TagEntry"
},
v57 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelDefinition"
},
v58 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ModelConfig"
},
v59 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelServiceConfig"
},
v60 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelHealthCheck"
},
v61 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Boolean"
},
v62 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v63 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "PreStartAction"
},
v64 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v65 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "String"
},
v66 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v67 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ModelRuntimeConfig"
},
v68 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "EnvironmentVariables"
},
v69 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "EnvironmentVariableEntry"
},
v70 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v71 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariant"
},
v72 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "RuntimeVariantPresetValue"
},
v73 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariantPreset"
},
v74 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "PresetTargetSpec"
},
v75 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ResourceConfig"
},
v76 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ResourceOpts"
},
v77 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceOptsEntry"
},
v78 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "AllocatedResourceSlot"
},
v79 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v80 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevisionPreset"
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
              (v5/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ClusterConfig",
                "kind": "LinkedField",
                "name": "clusterConfig",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v7/*: any*/)
                ],
                "storageKey": null
              },
              (v8/*: any*/),
              (v12/*: any*/),
              (v14/*: any*/),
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
                      (v9/*: any*/),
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
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v18/*: any*/),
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
              (v23/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v19/*: any*/),
                  (v20/*: any*/),
                  (v24/*: any*/),
                  (v22/*: any*/),
                  (v21/*: any*/)
                ],
                "storageKey": null
              },
              (v26/*: any*/),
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
                      (v9/*: any*/),
                      (v27/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelServiceConfig",
                        "kind": "LinkedField",
                        "name": "service",
                        "plural": false,
                        "selections": [
                          (v28/*: any*/),
                          (v29/*: any*/),
                          (v30/*: any*/),
                          (v31/*: any*/),
                          (v32/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelHealthCheck",
                            "kind": "LinkedField",
                            "name": "healthCheck",
                            "plural": false,
                            "selections": [
                              (v33/*: any*/),
                              (v34/*: any*/),
                              (v35/*: any*/),
                              (v36/*: any*/),
                              (v37/*: any*/),
                              (v38/*: any*/),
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
              (v5/*: any*/),
              (v14/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ClusterConfig",
                "kind": "LinkedField",
                "name": "clusterConfig",
                "plural": false,
                "selections": [
                  (v7/*: any*/),
                  (v6/*: any*/)
                ],
                "storageKey": null
              },
              (v8/*: any*/),
              (v12/*: any*/),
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
                    "selections": (v13/*: any*/),
                    "storageKey": null
                  },
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v18/*: any*/)
                ],
                "storageKey": null
              },
              (v23/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v19/*: any*/),
                  (v20/*: any*/),
                  (v24/*: any*/),
                  (v22/*: any*/)
                ],
                "storageKey": null
              },
              (v26/*: any*/),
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
                      (v9/*: any*/),
                      (v27/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelServiceConfig",
                        "kind": "LinkedField",
                        "name": "service",
                        "plural": false,
                        "selections": [
                          (v28/*: any*/),
                          (v29/*: any*/),
                          (v30/*: any*/),
                          (v31/*: any*/),
                          (v32/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelHealthCheck",
                            "kind": "LinkedField",
                            "name": "healthCheck",
                            "plural": false,
                            "selections": [
                              (v33/*: any*/),
                              (v34/*: any*/),
                              (v35/*: any*/),
                              (v36/*: any*/),
                              (v37/*: any*/),
                              (v38/*: any*/)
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
    "cacheID": "3fefe07222586866efcefed03eee8d77",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelDeployment"
        },
        "deployment.currentRevision": (v39/*: any*/),
        "deployment.currentRevision.clusterConfig": (v40/*: any*/),
        "deployment.currentRevision.clusterConfig.mode": (v41/*: any*/),
        "deployment.currentRevision.clusterConfig.size": (v42/*: any*/),
        "deployment.currentRevision.createdAt": (v43/*: any*/),
        "deployment.currentRevision.extraMounts": (v44/*: any*/),
        "deployment.currentRevision.extraMounts.mountDestination": (v45/*: any*/),
        "deployment.currentRevision.extraMounts.mountPerm": (v46/*: any*/),
        "deployment.currentRevision.extraMounts.subpath": (v45/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder": (v47/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.id": (v48/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.name": (v45/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.row_id": (v49/*: any*/),
        "deployment.currentRevision.extraMounts.vfolderId": (v48/*: any*/),
        "deployment.currentRevision.fieldId": (v50/*: any*/),
        "deployment.currentRevision.id": (v48/*: any*/),
        "deployment.currentRevision.imageV2": (v51/*: any*/),
        "deployment.currentRevision.imageV2.id": (v48/*: any*/),
        "deployment.currentRevision.imageV2.identity": (v52/*: any*/),
        "deployment.currentRevision.imageV2.identity.architecture": (v53/*: any*/),
        "deployment.currentRevision.imageV2.identity.canonicalName": (v53/*: any*/),
        "deployment.currentRevision.imageV2.metadata": (v54/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels": (v55/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.key": (v53/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.value": (v53/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags": (v56/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.key": (v53/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.value": (v53/*: any*/),
        "deployment.currentRevision.modelDefinition": (v57/*: any*/),
        "deployment.currentRevision.modelDefinition.models": (v58/*: any*/),
        "deployment.currentRevision.modelDefinition.models.modelPath": (v53/*: any*/),
        "deployment.currentRevision.modelDefinition.models.name": (v53/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service": (v59/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.command": (v45/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck": (v60/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.enable": (v61/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v42/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.initialDelay": (v62/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.interval": (v62/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxRetries": (v42/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v62/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.path": (v53/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.port": (v42/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions": (v63/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.action": (v53/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.args": (v64/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.shell": (v45/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.startCommand": (v65/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v66/*: any*/),
        "deployment.currentRevision.modelMountConfig.definitionPath": (v53/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v53/*: any*/),
        "deployment.currentRevision.modelMountConfig.subpath": (v45/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": (v47/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v48/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v45/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.row_id": (v49/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v48/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig": (v67/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ": (v68/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries": (v69/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.name": (v53/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.value": (v53/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v70/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant": (v71/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.id": (v48/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.name": (v53/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.readsVfolderConfigFiles": (v61/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantId": (v50/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v72/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v73/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v45/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v48/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v53/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v74/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v53/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v50/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v53/*: any*/),
        "deployment.currentRevision.resourceConfig": (v75/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts": (v76/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries": (v77/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.name": (v53/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.value": (v53/*: any*/),
        "deployment.currentRevision.resourceSlots": (v78/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v79/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v53/*: any*/),
        "deployment.currentRevision.revisionNumber": (v42/*: any*/),
        "deployment.currentRevision.revisionPreset": (v80/*: any*/),
        "deployment.currentRevision.revisionPreset.id": (v48/*: any*/),
        "deployment.currentRevision.revisionPreset.name": (v53/*: any*/),
        "deployment.currentRevision.revisionPresetId": (v49/*: any*/),
        "deployment.deployingRevision": (v39/*: any*/),
        "deployment.deployingRevision.clusterConfig": (v40/*: any*/),
        "deployment.deployingRevision.clusterConfig.mode": (v41/*: any*/),
        "deployment.deployingRevision.clusterConfig.size": (v42/*: any*/),
        "deployment.deployingRevision.createdAt": (v43/*: any*/),
        "deployment.deployingRevision.extraMounts": (v44/*: any*/),
        "deployment.deployingRevision.extraMounts.mountDestination": (v45/*: any*/),
        "deployment.deployingRevision.extraMounts.mountPerm": (v46/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder": (v47/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.id": (v48/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.name": (v45/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.row_id": (v49/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolderId": (v48/*: any*/),
        "deployment.deployingRevision.fieldId": (v50/*: any*/),
        "deployment.deployingRevision.id": (v48/*: any*/),
        "deployment.deployingRevision.imageV2": (v51/*: any*/),
        "deployment.deployingRevision.imageV2.id": (v48/*: any*/),
        "deployment.deployingRevision.imageV2.identity": (v52/*: any*/),
        "deployment.deployingRevision.imageV2.identity.architecture": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.identity.canonicalName": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.metadata": (v54/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels": (v55/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.key": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.value": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags": (v56/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.key": (v53/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.value": (v53/*: any*/),
        "deployment.deployingRevision.modelDefinition": (v57/*: any*/),
        "deployment.deployingRevision.modelDefinition.models": (v58/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.modelPath": (v53/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.name": (v53/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service": (v59/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.command": (v45/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck": (v60/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v42/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.initialDelay": (v62/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.interval": (v62/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxRetries": (v42/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v62/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.path": (v53/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.port": (v42/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions": (v63/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.action": (v53/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.args": (v64/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.shell": (v45/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.startCommand": (v65/*: any*/),
        "deployment.deployingRevision.modelMountConfig": (v66/*: any*/),
        "deployment.deployingRevision.modelMountConfig.definitionPath": (v53/*: any*/),
        "deployment.deployingRevision.modelMountConfig.mountDestination": (v53/*: any*/),
        "deployment.deployingRevision.modelMountConfig.subpath": (v45/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder": (v47/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.id": (v48/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.name": (v45/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.row_id": (v49/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolderId": (v48/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig": (v67/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ": (v68/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries": (v69/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.name": (v53/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.value": (v53/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v70/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant": (v71/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.id": (v48/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.name": (v53/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v72/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v73/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v45/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v48/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v53/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v74/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v53/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v50/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v53/*: any*/),
        "deployment.deployingRevision.resourceConfig": (v75/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts": (v76/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries": (v77/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.name": (v53/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.value": (v53/*: any*/),
        "deployment.deployingRevision.resourceSlots": (v78/*: any*/),
        "deployment.deployingRevision.resourceSlots.quantity": (v79/*: any*/),
        "deployment.deployingRevision.resourceSlots.slotName": (v53/*: any*/),
        "deployment.deployingRevision.revisionNumber": (v42/*: any*/),
        "deployment.deployingRevision.revisionPreset": (v80/*: any*/),
        "deployment.deployingRevision.revisionPreset.id": (v48/*: any*/),
        "deployment.deployingRevision.revisionPreset.name": (v53/*: any*/),
        "deployment.deployingRevision.revisionPresetId": (v49/*: any*/),
        "deployment.id": (v48/*: any*/),
        "deployment.replicaState": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ReplicaState"
        },
        "deployment.replicaState.desiredReplicaCount": (v42/*: any*/)
      }
    },
    "name": "DeploymentCurrentRevisionTabTestQuery",
    "operationKind": "query",
    "text": "query DeploymentCurrentRevisionTabTestQuery {\n  deployment(id: \"deployment-0000\") {\n    ...DeploymentCurrentRevisionTab_deployment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on ImageV2 {\n  identity {\n    canonicalName\n    architecture\n  }\n  metadata {\n    tags {\n      key\n      value\n    }\n    labels {\n      key\n      value\n    }\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  id\n  revisionNumber\n  revisionPresetId\n  clusterConfig {\n    mode\n    size\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  extraMounts {\n    vfolderId\n    vfolder {\n      name\n      id\n    }\n    mountDestination\n    subpath\n  }\n  modelRuntimeConfig {\n    runtimeVariantId\n    runtimeVariant {\n      name\n      readsVfolderConfigFiles\n      id\n    }\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      id\n      name\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        shell\n        startCommand\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          enable\n          path\n          maxRetries\n          initialDelay\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n  }\n}\n\nfragment DeploymentCurrentRevisionTab_deployment on ModelDeployment {\n  id\n  replicaState {\n    desiredReplicaCount\n  }\n  currentRevision {\n    id\n    fieldId\n    revisionNumber\n    createdAt\n    revisionPresetId\n    clusterConfig {\n      size\n    }\n    resourceSlots {\n      slotName\n      quantity\n    }\n    resourceConfig {\n      resourceOpts {\n        entries {\n          name\n          value\n        }\n      }\n    }\n    ...DeploymentRevisionSettingsSource_revision\n    ...DeploymentRevisionDetail_revision\n    ...DeploymentAddRevisionModal_revisionSource\n  }\n  deployingRevision {\n    id\n    fieldId\n    revisionNumber\n    ...DeploymentRevisionDetail_revision\n  }\n}\n\nfragment DeploymentRevisionDetail_revision on ModelRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  revisionPresetId\n  ...DeploymentRevisionSettingsSource_revision\n  clusterConfig {\n    mode\n    size\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  modelRuntimeConfig {\n    runtimeVariant {\n      name\n      id\n    }\n    inferenceRuntimeConfig\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        name\n        displayName\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  extraMounts {\n    vfolderId\n    mountDestination\n    mountPerm\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        startCommand\n        shell\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          path\n          initialDelay\n          maxRetries\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n}\n\nfragment DeploymentRevisionSettingsSource_revision on ModelRevision {\n  revisionPresetId\n  revisionPreset {\n    name\n    id\n  }\n}\n\nfragment FolderLink_vfolderNode on VirtualFolderNode {\n  row_id\n  name\n  ...VFolderNodeIdenticonFragment\n}\n\nfragment VFolderNodeIdenticonFragment on VirtualFolderNode {\n  id\n}\n"
  }
};
})();

(node as any).hash = "87f78987708923a2a5c7e65c9c6f6a22";

export default node;
