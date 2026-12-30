/**
 * @generated SignedSource<<7293b5a55a7bd3ac0d88a7a6dd3aa444>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentCurrentRevisionTabDrawerBodyTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentCurrentRevisionTabDrawerBodyTestQuery$data = {
  readonly revision: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
  } | null | undefined;
};
export type DeploymentCurrentRevisionTabDrawerBodyTestQuery = {
  response: DeploymentCurrentRevisionTabDrawerBodyTestQuery$data;
  variables: DeploymentCurrentRevisionTabDrawerBodyTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "revision-7"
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
  "name": "name",
  "storageKey": null
},
v3 = [
  (v2/*: any*/),
  (v1/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v5 = [
  (v2/*: any*/),
  (v4/*: any*/)
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "concreteType": "VirtualFolderNode",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v1/*: any*/),
    (v2/*: any*/),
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
v10 = [
  (v6/*: any*/),
  (v4/*: any*/)
],
v11 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v12 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v13 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "VirtualFolderNode"
},
v14 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v15 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v16 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v17 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v18 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentCurrentRevisionTabDrawerBodyTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelRevision",
        "kind": "LinkedField",
        "name": "revision",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentRevisionDetail_revision"
          }
        ],
        "storageKey": "revision(id:\"revision-7\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentCurrentRevisionTabDrawerBodyTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelRevision",
        "kind": "LinkedField",
        "name": "revision",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "revisionNumber",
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
            "name": "revisionPresetId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "revisionPreset",
            "plural": false,
            "selections": (v3/*: any*/),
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
          {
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
          {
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
                    "selections": (v5/*: any*/),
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
                "selections": (v3/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "inferenceRuntimeConfig",
                "storageKey": null
              },
              {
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
                    "selections": (v5/*: any*/),
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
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
                  (v4/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariantPreset",
                    "kind": "LinkedField",
                    "name": "preset",
                    "plural": false,
                    "selections": [
                      (v2/*: any*/),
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
                          (v6/*: any*/)
                        ],
                        "storageKey": null
                      },
                      (v1/*: any*/)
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
              (v7/*: any*/),
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "definitionPath",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "subpath",
                "storageKey": null
              },
              (v9/*: any*/)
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
              (v7/*: any*/),
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "mountPerm",
                "storageKey": null
              },
              (v9/*: any*/)
            ],
            "storageKey": null
          },
          {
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
                    "selections": (v10/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ImageV2LabelEntry",
                    "kind": "LinkedField",
                    "name": "labels",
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
                  (v2/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "modelPath",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelServiceConfig",
                    "kind": "LinkedField",
                    "name": "service",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "command",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "startCommand",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "shell",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "port",
                        "storageKey": null
                      },
                      {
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
                            "name": "path",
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
                            "name": "maxRetries",
                            "storageKey": null
                          },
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
        "storageKey": "revision(id:\"revision-7\")"
      }
    ]
  },
  "params": {
    "cacheID": "d8a6b5b3961458373649556da36dc9ac",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "revision": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelRevision"
        },
        "revision.clusterConfig": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ClusterConfig"
        },
        "revision.clusterConfig.mode": {
          "enumValues": [
            "SINGLE_NODE",
            "MULTI_NODE"
          ],
          "nullable": false,
          "plural": false,
          "type": "ClusterMode"
        },
        "revision.clusterConfig.size": (v11/*: any*/),
        "revision.createdAt": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DateTime"
        },
        "revision.extraMounts": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ExtraVFolderMountInfo"
        },
        "revision.extraMounts.mountDestination": (v12/*: any*/),
        "revision.extraMounts.mountPerm": {
          "enumValues": [
            "READ_ONLY",
            "READ_WRITE",
            "RW_DELETE"
          ],
          "nullable": false,
          "plural": false,
          "type": "MountPermission"
        },
        "revision.extraMounts.vfolder": (v13/*: any*/),
        "revision.extraMounts.vfolder.id": (v14/*: any*/),
        "revision.extraMounts.vfolder.name": (v12/*: any*/),
        "revision.extraMounts.vfolder.row_id": (v15/*: any*/),
        "revision.extraMounts.vfolderId": (v14/*: any*/),
        "revision.fieldId": (v16/*: any*/),
        "revision.id": (v14/*: any*/),
        "revision.imageV2": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ImageV2"
        },
        "revision.imageV2.id": (v14/*: any*/),
        "revision.imageV2.identity": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ImageV2IdentityInfo"
        },
        "revision.imageV2.identity.architecture": (v17/*: any*/),
        "revision.imageV2.identity.canonicalName": (v17/*: any*/),
        "revision.imageV2.metadata": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ImageV2MetadataInfo"
        },
        "revision.imageV2.metadata.labels": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageV2LabelEntry"
        },
        "revision.imageV2.metadata.labels.key": (v17/*: any*/),
        "revision.imageV2.metadata.labels.value": (v17/*: any*/),
        "revision.imageV2.metadata.tags": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageV2TagEntry"
        },
        "revision.imageV2.metadata.tags.key": (v17/*: any*/),
        "revision.imageV2.metadata.tags.value": (v17/*: any*/),
        "revision.modelDefinition": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelDefinition"
        },
        "revision.modelDefinition.models": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ModelConfig"
        },
        "revision.modelDefinition.models.modelPath": (v17/*: any*/),
        "revision.modelDefinition.models.name": (v17/*: any*/),
        "revision.modelDefinition.models.service": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelServiceConfig"
        },
        "revision.modelDefinition.models.service.command": (v12/*: any*/),
        "revision.modelDefinition.models.service.healthCheck": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelHealthCheck"
        },
        "revision.modelDefinition.models.service.healthCheck.expectedStatusCode": (v11/*: any*/),
        "revision.modelDefinition.models.service.healthCheck.initialDelay": (v18/*: any*/),
        "revision.modelDefinition.models.service.healthCheck.interval": (v18/*: any*/),
        "revision.modelDefinition.models.service.healthCheck.maxRetries": (v11/*: any*/),
        "revision.modelDefinition.models.service.healthCheck.maxWaitTime": (v18/*: any*/),
        "revision.modelDefinition.models.service.healthCheck.path": (v17/*: any*/),
        "revision.modelDefinition.models.service.port": (v11/*: any*/),
        "revision.modelDefinition.models.service.preStartActions": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "PreStartAction"
        },
        "revision.modelDefinition.models.service.preStartActions.action": (v17/*: any*/),
        "revision.modelDefinition.models.service.preStartActions.args": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "JSON"
        },
        "revision.modelDefinition.models.service.shell": (v12/*: any*/),
        "revision.modelDefinition.models.service.startCommand": {
          "enumValues": null,
          "nullable": true,
          "plural": true,
          "type": "String"
        },
        "revision.modelMountConfig": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelMountConfig"
        },
        "revision.modelMountConfig.definitionPath": (v17/*: any*/),
        "revision.modelMountConfig.mountDestination": (v17/*: any*/),
        "revision.modelMountConfig.subpath": (v12/*: any*/),
        "revision.modelMountConfig.vfolder": (v13/*: any*/),
        "revision.modelMountConfig.vfolder.id": (v14/*: any*/),
        "revision.modelMountConfig.vfolder.name": (v12/*: any*/),
        "revision.modelMountConfig.vfolder.row_id": (v15/*: any*/),
        "revision.modelMountConfig.vfolderId": (v14/*: any*/),
        "revision.modelRuntimeConfig": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ModelRuntimeConfig"
        },
        "revision.modelRuntimeConfig.environ": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "EnvironmentVariables"
        },
        "revision.modelRuntimeConfig.environ.entries": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "EnvironmentVariableEntry"
        },
        "revision.modelRuntimeConfig.environ.entries.name": (v17/*: any*/),
        "revision.modelRuntimeConfig.environ.entries.value": (v17/*: any*/),
        "revision.modelRuntimeConfig.inferenceRuntimeConfig": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "JSON"
        },
        "revision.modelRuntimeConfig.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "revision.modelRuntimeConfig.runtimeVariant.id": (v14/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariant.name": (v17/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "RuntimeVariantPresetValue"
        },
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariantPreset"
        },
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset.displayName": (v12/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset.id": (v14/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset.name": (v17/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "PresetTargetSpec"
        },
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.preset.targetSpec.key": (v17/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.presetId": (v16/*: any*/),
        "revision.modelRuntimeConfig.runtimeVariantPresetValues.value": (v17/*: any*/),
        "revision.resourceConfig": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ResourceConfig"
        },
        "revision.resourceConfig.resourceOpts": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceOpts"
        },
        "revision.resourceConfig.resourceOpts.entries": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ResourceOptsEntry"
        },
        "revision.resourceConfig.resourceOpts.entries.name": (v17/*: any*/),
        "revision.resourceConfig.resourceOpts.entries.value": (v17/*: any*/),
        "revision.resourceSlots": {
          "enumValues": null,
          "nullable": true,
          "plural": true,
          "type": "AllocatedResourceSlot"
        },
        "revision.resourceSlots.quantity": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Decimal"
        },
        "revision.resourceSlots.slotName": (v17/*: any*/),
        "revision.revisionNumber": (v11/*: any*/),
        "revision.revisionPreset": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DeploymentRevisionPreset"
        },
        "revision.revisionPreset.id": (v14/*: any*/),
        "revision.revisionPreset.name": (v17/*: any*/),
        "revision.revisionPresetId": (v15/*: any*/)
      }
    },
    "name": "DeploymentCurrentRevisionTabDrawerBodyTestQuery",
    "operationKind": "query",
    "text": "query DeploymentCurrentRevisionTabDrawerBodyTestQuery {\n  revision(id: \"revision-7\") {\n    ...DeploymentRevisionDetail_revision\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on ImageV2 {\n  identity {\n    canonicalName\n    architecture\n  }\n  metadata {\n    tags {\n      key\n      value\n    }\n    labels {\n      key\n      value\n    }\n  }\n}\n\nfragment DeploymentRevisionDetail_revision on ModelRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  revisionPresetId\n  ...DeploymentRevisionSettingsSource_revision\n  clusterConfig {\n    mode\n    size\n  }\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceConfig {\n    resourceOpts {\n      entries {\n        name\n        value\n      }\n    }\n  }\n  modelRuntimeConfig {\n    runtimeVariant {\n      name\n      id\n    }\n    inferenceRuntimeConfig\n    environ {\n      entries {\n        name\n        value\n      }\n    }\n    runtimeVariantPresetValues {\n      presetId\n      value\n      preset {\n        name\n        displayName\n        targetSpec {\n          key\n        }\n        id\n      }\n    }\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  extraMounts {\n    vfolderId\n    mountDestination\n    mountPerm\n    vfolder {\n      id\n      name\n      ...FolderLink_vfolderNode\n    }\n  }\n  imageV2 {\n    id\n    identity {\n      canonicalName\n      architecture\n    }\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n  modelDefinition {\n    models {\n      name\n      modelPath\n      service {\n        command\n        startCommand\n        shell\n        port\n        preStartActions {\n          action\n          args\n        }\n        healthCheck {\n          path\n          initialDelay\n          maxRetries\n          interval\n          maxWaitTime\n          expectedStatusCode\n        }\n      }\n    }\n  }\n}\n\nfragment DeploymentRevisionSettingsSource_revision on ModelRevision {\n  revisionPresetId\n  revisionPreset {\n    name\n    id\n  }\n}\n\nfragment FolderLink_vfolderNode on VirtualFolderNode {\n  row_id\n  name\n  ...VFolderNodeIdenticonFragment\n}\n\nfragment VFolderNodeIdenticonFragment on VirtualFolderNode {\n  id\n}\n"
  }
};
})();

(node as any).hash = "82a247d192375c86433b64cd280fe302";

export default node;
