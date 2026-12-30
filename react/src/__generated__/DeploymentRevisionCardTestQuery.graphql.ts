/**
 * @generated SignedSource<<f9abebd7e11f6913ff70e2ee01840303>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionCardTestQuery$variables = {
  id: string;
};
export type DeploymentRevisionCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionCard_deployment">;
  } | null | undefined;
};
export type DeploymentRevisionCardTestQuery = {
  response: DeploymentRevisionCardTestQuery$data;
  variables: DeploymentRevisionCardTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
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
  "concreteType": "ClusterConfig",
  "kind": "LinkedField",
  "name": "clusterConfig",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "mode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "size",
      "storageKey": null
    }
  ],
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
  "name": "value",
  "storageKey": null
},
v9 = [
  (v7/*: any*/),
  (v8/*: any*/)
],
v10 = {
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
          "selections": (v9/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v11 = {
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
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "row_id",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPerm",
  "storageKey": null
},
v17 = {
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
      "selections": (v9/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "presetId",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "concreteType": "PresetTargetSpec",
  "kind": "LinkedField",
  "name": "targetSpec",
  "plural": false,
  "selections": [
    (v19/*: any*/)
  ],
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "inferenceRuntimeConfig",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "concreteType": "VirtualFolderNode",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v7/*: any*/),
    (v13/*: any*/)
  ],
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "definitionPath",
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
  "name": "shell",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startCommand",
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
  "name": "maxRetries",
  "storageKey": null
},
v33 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "initialDelay",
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
v37 = [
  (v19/*: any*/),
  (v8/*: any*/)
],
v38 = {
  "alias": null,
  "args": null,
  "concreteType": "ImageV2",
  "kind": "LinkedField",
  "name": "imageV2",
  "plural": false,
  "selections": [
    (v2/*: any*/),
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
          "selections": (v37/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ImageV2LabelEntry",
          "kind": "LinkedField",
          "name": "labels",
          "plural": true,
          "selections": (v37/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v39 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v40 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v41 = [
  (v7/*: any*/),
  (v2/*: any*/)
],
v42 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionPreset",
  "kind": "LinkedField",
  "name": "revisionPreset",
  "plural": false,
  "selections": (v41/*: any*/),
  "storageKey": null
},
v43 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v44 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v45 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v46 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelRevision"
},
v47 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ClusterConfig"
},
v48 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v49 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v50 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "DateTime"
},
v51 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ExtraVFolderMountInfo"
},
v52 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v53 = {
  "enumValues": [
    "READ_ONLY",
    "READ_WRITE",
    "RW_DELETE"
  ],
  "nullable": false,
  "plural": false,
  "type": "MountPermission"
},
v54 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "VirtualFolderNode"
},
v55 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v56 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ImageV2"
},
v57 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2IdentityInfo"
},
v58 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ImageV2MetadataInfo"
},
v59 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2LabelEntry"
},
v60 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageV2TagEntry"
},
v61 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelDefinition"
},
v62 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ModelConfig"
},
v63 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelServiceConfig"
},
v64 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelHealthCheck"
},
v65 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Boolean"
},
v66 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v67 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "PreStartAction"
},
v68 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v69 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "String"
},
v70 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v71 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ModelRuntimeConfig"
},
v72 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "EnvironmentVariables"
},
v73 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "EnvironmentVariableEntry"
},
v74 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v75 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariant"
},
v76 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "RuntimeVariantPresetValue"
},
v77 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "RuntimeVariantPreset"
},
v78 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "PresetTargetSpec"
},
v79 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ResourceConfig"
},
v80 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ResourceOpts"
},
v81 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceOptsEntry"
},
v82 = {
  "enumValues": null,
  "nullable": true,
  "plural": true,
  "type": "AllocatedResourceSlot"
},
v83 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v84 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevisionPreset"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentRevisionCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentRevisionCard_deployment"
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentRevisionCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "VirtualFolderNode",
                    "kind": "LinkedField",
                    "name": "vfolder",
                    "plural": false,
                    "selections": [
                      (v7/*: any*/),
                      (v2/*: any*/),
                      (v13/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/)
                ],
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
                    "kind": "ScalarField",
                    "name": "runtimeVariantId",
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
                      (v7/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "readsVfolderConfigFiles",
                        "storageKey": null
                      },
                      (v2/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v17/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariantPresetValue",
                    "kind": "LinkedField",
                    "name": "runtimeVariantPresetValues",
                    "plural": true,
                    "selections": [
                      (v18/*: any*/),
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "RuntimeVariantPreset",
                        "kind": "LinkedField",
                        "name": "preset",
                        "plural": false,
                        "selections": [
                          (v20/*: any*/),
                          (v2/*: any*/),
                          (v7/*: any*/),
                          (v21/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v22/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelMountConfig",
                "kind": "LinkedField",
                "name": "modelMountConfig",
                "plural": false,
                "selections": [
                  (v12/*: any*/),
                  (v23/*: any*/),
                  (v14/*: any*/),
                  (v24/*: any*/),
                  (v15/*: any*/)
                ],
                "storageKey": null
              },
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
                      (v7/*: any*/),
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
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "enable",
                                "storageKey": null
                              },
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
              },
              (v38/*: any*/),
              (v39/*: any*/),
              (v40/*: any*/),
              (v42/*: any*/)
            ],
            "storageKey": null
          },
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
            "name": "deployingRevision",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v39/*: any*/),
              (v4/*: any*/),
              (v40/*: any*/),
              (v5/*: any*/),
              (v42/*: any*/),
              (v6/*: any*/),
              (v11/*: any*/),
              (v10/*: any*/),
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
                    "selections": (v41/*: any*/),
                    "storageKey": null
                  },
                  (v22/*: any*/),
                  (v17/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariantPresetValue",
                    "kind": "LinkedField",
                    "name": "runtimeVariantPresetValues",
                    "plural": true,
                    "selections": [
                      (v18/*: any*/),
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "RuntimeVariantPreset",
                        "kind": "LinkedField",
                        "name": "preset",
                        "plural": false,
                        "selections": [
                          (v7/*: any*/),
                          (v21/*: any*/),
                          (v20/*: any*/),
                          (v2/*: any*/)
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
                "concreteType": "ModelMountConfig",
                "kind": "LinkedField",
                "name": "modelMountConfig",
                "plural": false,
                "selections": [
                  (v12/*: any*/),
                  (v14/*: any*/),
                  (v24/*: any*/),
                  (v15/*: any*/),
                  (v23/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ExtraVFolderMountInfo",
                "kind": "LinkedField",
                "name": "extraMounts",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  (v14/*: any*/),
                  (v16/*: any*/),
                  (v23/*: any*/)
                ],
                "storageKey": null
              },
              (v38/*: any*/),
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
                      (v7/*: any*/),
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
                          (v28/*: any*/),
                          (v27/*: any*/),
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
                              (v33/*: any*/),
                              (v32/*: any*/),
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
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeploymentMetadata",
            "kind": "LinkedField",
            "name": "metadata",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "status",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "projectId",
                "storageKey": null
              },
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "resourceGroupName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectV2",
                "kind": "LinkedField",
                "name": "projectV2",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ProjectBasicInfo",
                    "kind": "LinkedField",
                    "name": "basicInfo",
                    "plural": false,
                    "selections": [
                      (v7/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "type",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "UserV2",
            "kind": "LinkedField",
            "name": "creator",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "UserV2BasicInfo",
                "kind": "LinkedField",
                "name": "basicInfo",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "17730d153306445f8c0333cb4a644ef5",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelDeployment"
        },
        "deployment.creator": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UserV2"
        },
        "deployment.creator.basicInfo": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UserV2BasicInfo"
        },
        "deployment.creator.basicInfo.email": (v43/*: any*/),
        "deployment.creator.entityId": (v44/*: any*/),
        "deployment.creator.id": (v45/*: any*/),
        "deployment.currentRevision": (v46/*: any*/),
        "deployment.currentRevision.clusterConfig": (v47/*: any*/),
        "deployment.currentRevision.clusterConfig.mode": (v48/*: any*/),
        "deployment.currentRevision.clusterConfig.size": (v49/*: any*/),
        "deployment.currentRevision.createdAt": (v50/*: any*/),
        "deployment.currentRevision.extraMounts": (v51/*: any*/),
        "deployment.currentRevision.extraMounts.mountDestination": (v52/*: any*/),
        "deployment.currentRevision.extraMounts.mountPerm": (v53/*: any*/),
        "deployment.currentRevision.extraMounts.subpath": (v52/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder": (v54/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.id": (v45/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.name": (v52/*: any*/),
        "deployment.currentRevision.extraMounts.vfolder.row_id": (v55/*: any*/),
        "deployment.currentRevision.extraMounts.vfolderId": (v45/*: any*/),
        "deployment.currentRevision.fieldId": (v44/*: any*/),
        "deployment.currentRevision.id": (v45/*: any*/),
        "deployment.currentRevision.imageV2": (v56/*: any*/),
        "deployment.currentRevision.imageV2.id": (v45/*: any*/),
        "deployment.currentRevision.imageV2.identity": (v57/*: any*/),
        "deployment.currentRevision.imageV2.identity.architecture": (v43/*: any*/),
        "deployment.currentRevision.imageV2.identity.canonicalName": (v43/*: any*/),
        "deployment.currentRevision.imageV2.metadata": (v58/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels": (v59/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.key": (v43/*: any*/),
        "deployment.currentRevision.imageV2.metadata.labels.value": (v43/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags": (v60/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.key": (v43/*: any*/),
        "deployment.currentRevision.imageV2.metadata.tags.value": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition": (v61/*: any*/),
        "deployment.currentRevision.modelDefinition.models": (v62/*: any*/),
        "deployment.currentRevision.modelDefinition.models.modelPath": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.name": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service": (v63/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.command": (v52/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck": (v64/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.enable": (v65/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v49/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.initialDelay": (v66/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.interval": (v66/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxRetries": (v49/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v66/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.healthCheck.path": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.port": (v49/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions": (v67/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.action": (v43/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.preStartActions.args": (v68/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.shell": (v52/*: any*/),
        "deployment.currentRevision.modelDefinition.models.service.startCommand": (v69/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v70/*: any*/),
        "deployment.currentRevision.modelMountConfig.definitionPath": (v43/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v43/*: any*/),
        "deployment.currentRevision.modelMountConfig.subpath": (v52/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": (v54/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v45/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v52/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.row_id": (v55/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v45/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig": (v71/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ": (v72/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries": (v73/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.name": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.environ.entries.value": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v74/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant": (v75/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.id": (v45/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.name": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariant.readsVfolderConfigFiles": (v65/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantId": (v44/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v76/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v77/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v52/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v45/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v78/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v43/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v44/*: any*/),
        "deployment.currentRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v43/*: any*/),
        "deployment.currentRevision.resourceConfig": (v79/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts": (v80/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries": (v81/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.name": (v43/*: any*/),
        "deployment.currentRevision.resourceConfig.resourceOpts.entries.value": (v43/*: any*/),
        "deployment.currentRevision.resourceSlots": (v82/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v83/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v43/*: any*/),
        "deployment.currentRevision.revisionNumber": (v49/*: any*/),
        "deployment.currentRevision.revisionPreset": (v84/*: any*/),
        "deployment.currentRevision.revisionPreset.id": (v45/*: any*/),
        "deployment.currentRevision.revisionPreset.name": (v43/*: any*/),
        "deployment.currentRevision.revisionPresetId": (v55/*: any*/),
        "deployment.deployingRevision": (v46/*: any*/),
        "deployment.deployingRevision.clusterConfig": (v47/*: any*/),
        "deployment.deployingRevision.clusterConfig.mode": (v48/*: any*/),
        "deployment.deployingRevision.clusterConfig.size": (v49/*: any*/),
        "deployment.deployingRevision.createdAt": (v50/*: any*/),
        "deployment.deployingRevision.extraMounts": (v51/*: any*/),
        "deployment.deployingRevision.extraMounts.mountDestination": (v52/*: any*/),
        "deployment.deployingRevision.extraMounts.mountPerm": (v53/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder": (v54/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.id": (v45/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.name": (v52/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolder.row_id": (v55/*: any*/),
        "deployment.deployingRevision.extraMounts.vfolderId": (v45/*: any*/),
        "deployment.deployingRevision.fieldId": (v44/*: any*/),
        "deployment.deployingRevision.id": (v45/*: any*/),
        "deployment.deployingRevision.imageV2": (v56/*: any*/),
        "deployment.deployingRevision.imageV2.id": (v45/*: any*/),
        "deployment.deployingRevision.imageV2.identity": (v57/*: any*/),
        "deployment.deployingRevision.imageV2.identity.architecture": (v43/*: any*/),
        "deployment.deployingRevision.imageV2.identity.canonicalName": (v43/*: any*/),
        "deployment.deployingRevision.imageV2.metadata": (v58/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels": (v59/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.key": (v43/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.labels.value": (v43/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags": (v60/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.key": (v43/*: any*/),
        "deployment.deployingRevision.imageV2.metadata.tags.value": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition": (v61/*: any*/),
        "deployment.deployingRevision.modelDefinition.models": (v62/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.modelPath": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.name": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service": (v63/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.command": (v52/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck": (v64/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v49/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.initialDelay": (v66/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.interval": (v66/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxRetries": (v49/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.maxWaitTime": (v66/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.healthCheck.path": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.port": (v49/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions": (v67/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.action": (v43/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.preStartActions.args": (v68/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.shell": (v52/*: any*/),
        "deployment.deployingRevision.modelDefinition.models.service.startCommand": (v69/*: any*/),
        "deployment.deployingRevision.modelMountConfig": (v70/*: any*/),
        "deployment.deployingRevision.modelMountConfig.definitionPath": (v43/*: any*/),
        "deployment.deployingRevision.modelMountConfig.mountDestination": (v43/*: any*/),
        "deployment.deployingRevision.modelMountConfig.subpath": (v52/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder": (v54/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.id": (v45/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.name": (v52/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolder.row_id": (v55/*: any*/),
        "deployment.deployingRevision.modelMountConfig.vfolderId": (v45/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig": (v71/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ": (v72/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries": (v73/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.name": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.environ.entries.value": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.inferenceRuntimeConfig": (v74/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant": (v75/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.id": (v45/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariant.name": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues": (v76/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset": (v77/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v52/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v45/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": (v78/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v43/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v44/*: any*/),
        "deployment.deployingRevision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v43/*: any*/),
        "deployment.deployingRevision.resourceConfig": (v79/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts": (v80/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries": (v81/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.name": (v43/*: any*/),
        "deployment.deployingRevision.resourceConfig.resourceOpts.entries.value": (v43/*: any*/),
        "deployment.deployingRevision.resourceSlots": (v82/*: any*/),
        "deployment.deployingRevision.resourceSlots.quantity": (v83/*: any*/),
        "deployment.deployingRevision.resourceSlots.slotName": (v43/*: any*/),
        "deployment.deployingRevision.revisionNumber": (v49/*: any*/),
        "deployment.deployingRevision.revisionPreset": (v84/*: any*/),
        "deployment.deployingRevision.revisionPreset.id": (v45/*: any*/),
        "deployment.deployingRevision.revisionPreset.name": (v43/*: any*/),
        "deployment.deployingRevision.revisionPresetId": (v55/*: any*/),
        "deployment.entityId": (v44/*: any*/),
        "deployment.id": (v45/*: any*/),
        "deployment.metadata": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ModelDeploymentMetadata"
        },
        "deployment.metadata.name": (v43/*: any*/),
        "deployment.metadata.projectId": (v45/*: any*/),
        "deployment.metadata.projectV2": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ProjectV2"
        },
        "deployment.metadata.projectV2.basicInfo": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ProjectBasicInfo"
        },
        "deployment.metadata.projectV2.basicInfo.name": (v43/*: any*/),
        "deployment.metadata.projectV2.basicInfo.type": {
          "enumValues": [
            "GENERAL",
            "MODEL_STORE",
            "PERSONAL"
          ],
          "nullable": false,
          "plural": false,
          "type": "ProjectTypeV2"
        },
        "deployment.metadata.projectV2.id": (v45/*: any*/),
        "deployment.metadata.resourceGroupName": (v43/*: any*/),
        "deployment.metadata.status": {
          "enumValues": [
            "PENDING",
            "SCALING",
            "DEPLOYING",
            "READY",
            "STOPPING",
            "STOPPED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentStatus"
        },
        "deployment.replicaState": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ReplicaState"
        },
        "deployment.replicaState.desiredReplicaCount": (v49/*: any*/)
      }
    },
    "name": "DeploymentRevisionCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionCardTestQuery(\n  $id: ID!\n) {\n  deployment(id: $id) {\n    ...DeploymentRevisionCard_deployment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on ImageV2 {\n  identity {\n    canonicalName\n    architecture\n  }\n  metadata {\n    tags {\n      key\n      value\n    }\n    labels {\n      key\n      value\n    }\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on ModelDeployment {\n  id\n  entityId\n  metadata {\n    name\n    resourceGroupName\n    projectId\n    projectV2 {\n      basicInfo {\n        name\n        type\n      }\n      id\n    }\n  }\n  creator {\n    entityId\n    basicInfo {\n      email\n    }\n    id\n  }\n  currentRevision {\n    id\n    modelMountConfig {\n      vfolderId\n    }\n    ...DeploymentAddRevisionModal_revisionSource\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  id\n  revisionNumber\n  revisionPresetId\n  clusterConfig {\n    mode\n    size\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  extraMounts {\n    vfolderId\n    vfolder {\n      name\n      id\n    }\n    mountDestination\n    subpath\n  }\n  modelRuntimeConfig {\n    runtimeVariantId\n    runtimeVariant {\n      name\n      readsVfolderConfigFiles\n      id\n    }\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      id\n      name\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        shell\n        startCommand\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          enable\n          path\n          maxRetries\n          initialDelay\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n  }\n}\n\nfragment DeploymentCurrentRevisionTab_deployment on ModelDeployment {\n  id\n  replicaState {\n    desiredReplicaCount\n  }\n  currentRevision {\n    id\n    fieldId\n    revisionNumber\n    createdAt\n    revisionPresetId\n    clusterConfig {\n      size\n    }\n    resourceSlots {\n      slotName\n      quantity\n    }\n    resourceConfig {\n      resourceOpts {\n        entries {\n          name\n          value\n        }\n      }\n    }\n    ...DeploymentRevisionSettingsSource_revision\n    ...DeploymentRevisionDetail_revision\n    ...DeploymentAddRevisionModal_revisionSource\n  }\n  deployingRevision {\n    id\n    fieldId\n    revisionNumber\n    ...DeploymentRevisionDetail_revision\n  }\n}\n\nfragment DeploymentRevisionCard_deployment on ModelDeployment {\n  id\n  entityId\n  currentRevision {\n    id\n    ...DeploymentAddRevisionModal_revisionSource\n  }\n  ...DeploymentCurrentRevisionTab_deployment\n  ...DeploymentRevisionHistoryTab_deployment\n}\n\nfragment DeploymentRevisionDetail_revision on ModelRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  revisionPresetId\n  ...DeploymentRevisionSettingsSource_revision\n  clusterConfig {\n    mode\n    size\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  modelRuntimeConfig {\n    runtimeVariant {\n      name\n      id\n    }\n    inferenceRuntimeConfig\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        name\n        displayName\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  extraMounts {\n    vfolderId\n    mountDestination\n    mountPerm\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        startCommand\n        shell\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          path\n          initialDelay\n          maxRetries\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n}\n\nfragment DeploymentRevisionHistoryTab_deployment on ModelDeployment {\n  id\n  entityId\n  metadata {\n    status\n    projectId\n  }\n  ...DeploymentAddRevisionModal_deployment\n}\n\nfragment DeploymentRevisionSettingsSource_revision on ModelRevision {\n  revisionPresetId\n  revisionPreset {\n    name\n    id\n  }\n}\n\nfragment FolderLink_vfolderNode on VirtualFolderNode {\n  row_id\n  name\n  ...VFolderNodeIdenticonFragment\n}\n\nfragment VFolderNodeIdenticonFragment on VirtualFolderNode {\n  id\n}\n"
  }
};
})();

(node as any).hash = "085a7a32b7df6396c70e87597fa7c42d";

export default node;
