/**
 * @generated SignedSource<<af88a8f538c698455f12284371d7b36e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionHistoryTabTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentRevisionHistoryTabTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionHistoryTab_deployment">;
  } | null | undefined;
};
export type DeploymentRevisionHistoryTabTestQuery = {
  response: DeploymentRevisionHistoryTabTestQuery$data;
  variables: DeploymentRevisionHistoryTabTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment-id"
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
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "runtimeVariantId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelDefinition",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterMode",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterSize",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceOpts",
  "storageKey": null
},
v12 = {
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
v13 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionMount",
  "kind": "LinkedField",
  "name": "mounts",
  "plural": true,
  "selections": [
    (v5/*: any*/),
    (v7/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "mountPermission",
      "storageKey": null
    },
    (v8/*: any*/)
  ],
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "environ",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryHost",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "image",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "concreteType": "ImageLabel",
  "kind": "LinkedField",
  "name": "labels",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "key",
      "storageKey": null
    },
    (v15/*: any*/)
  ],
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "imageId",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startupCommand",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionPort",
  "kind": "LinkedField",
  "name": "ports",
  "plural": true,
  "selections": [
    (v23/*: any*/),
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
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentHealthCheck",
  "kind": "LinkedField",
  "name": "healthCheck",
  "plural": false,
  "selections": [
    (v23/*: any*/),
    (v25/*: any*/),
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
v27 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentMetricsEndpoint",
  "kind": "LinkedField",
  "name": "metricsEndpoint",
  "plural": false,
  "selections": [
    (v23/*: any*/),
    (v25/*: any*/)
  ],
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "bootstrapScript",
  "storageKey": null
},
v29 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "callbackUrl",
  "storageKey": null
},
v30 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "terminationGracePeriod",
  "storageKey": null
},
v31 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v32 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v33 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v34 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v35 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v36 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v37 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v38 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v39 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v40 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v41 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v42 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v43 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v44 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v45 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v46 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v47 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v48 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v49 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v50 = {
  "enumValues": [
    "TCP",
    "HTTP",
    "PREOPEN",
    "VNC",
    "RDP"
  ],
  "nullable": false,
  "plural": false,
  "type": "DeploymentPortProtocol"
},
v51 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v52 = {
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
    "name": "DeploymentRevisionHistoryTabTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentRevisionHistoryTab_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentRevisionHistoryTabTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "state",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredState",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "projectId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "managedBy",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelMountConfig",
                "kind": "LinkedField",
                "name": "modelMountConfig",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "VFolder",
                    "kind": "LinkedField",
                    "name": "vfolder",
                    "plural": false,
                    "selections": [
                      (v2/*: any*/),
                      (v6/*: any*/),
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v7/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "definitionPath",
                    "storageKey": null
                  },
                  (v8/*: any*/)
                ],
                "storageKey": null
              },
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "revisionPresetId",
                "storageKey": null
              },
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "readsVfolderConfigFiles",
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              },
              (v14/*: any*/),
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
                  (v15/*: any*/)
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
                  (v1/*: any*/),
                  (v6/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v19/*: any*/),
                  (v20/*: any*/)
                ],
                "storageKey": null
              },
              (v21/*: any*/),
              (v22/*: any*/),
              (v24/*: any*/),
              (v26/*: any*/),
              (v27/*: any*/),
              (v28/*: any*/),
              (v29/*: any*/),
              (v30/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelMountConfig",
                "kind": "LinkedField",
                "name": "modelMountConfig",
                "plural": false,
                "selections": [
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              (v1/*: any*/),
              (v21/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Image",
                "kind": "LinkedField",
                "name": "image",
                "plural": false,
                "selections": [
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v19/*: any*/),
                  (v20/*: any*/),
                  (v1/*: any*/)
                ],
                "storageKey": null
              },
              (v22/*: any*/),
              (v24/*: any*/),
              (v26/*: any*/),
              (v27/*: any*/),
              (v14/*: any*/),
              (v13/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v12/*: any*/),
              (v11/*: any*/),
              (v28/*: any*/),
              (v29/*: any*/),
              (v30/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v6/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "type",
                "storageKey": null
              },
              (v1/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "creator",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              (v1/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v6/*: any*/),
              (v1/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupId",
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "9ab4b2392ac03b2ef6a937646460dc50",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.creator": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "User"
        },
        "deployment.creator.email": (v31/*: any*/),
        "deployment.creator.entityId": (v32/*: any*/),
        "deployment.creator.id": (v33/*: any*/),
        "deployment.currentRevision": (v34/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v35/*: any*/),
        "deployment.currentRevision.callbackUrl": (v35/*: any*/),
        "deployment.currentRevision.clusterMode": (v36/*: any*/),
        "deployment.currentRevision.clusterSize": (v37/*: any*/),
        "deployment.currentRevision.environ": (v38/*: any*/),
        "deployment.currentRevision.healthCheck": (v39/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v37/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v40/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v40/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v37/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v40/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v31/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v37/*: any*/),
        "deployment.currentRevision.id": (v33/*: any*/),
        "deployment.currentRevision.image": (v41/*: any*/),
        "deployment.currentRevision.image.architecture": (v31/*: any*/),
        "deployment.currentRevision.image.id": (v33/*: any*/),
        "deployment.currentRevision.image.image": (v31/*: any*/),
        "deployment.currentRevision.image.labels": (v42/*: any*/),
        "deployment.currentRevision.image.labels.key": (v31/*: any*/),
        "deployment.currentRevision.image.labels.value": (v31/*: any*/),
        "deployment.currentRevision.image.name": (v31/*: any*/),
        "deployment.currentRevision.image.registryHost": (v31/*: any*/),
        "deployment.currentRevision.image.tag": (v35/*: any*/),
        "deployment.currentRevision.imageId": (v43/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v44/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v31/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v37/*: any*/),
        "deployment.currentRevision.modelDefinition": (v45/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v46/*: any*/),
        "deployment.currentRevision.modelMountConfig.definitionPath": (v35/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v31/*: any*/),
        "deployment.currentRevision.modelMountConfig.subpath": (v35/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "deployment.currentRevision.modelMountConfig.vfolder.entityId": (v32/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v33/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v31/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v43/*: any*/),
        "deployment.currentRevision.mounts": (v47/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v35/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v48/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v35/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v43/*: any*/),
        "deployment.currentRevision.ports": (v49/*: any*/),
        "deployment.currentRevision.ports.port": (v37/*: any*/),
        "deployment.currentRevision.ports.protocol": (v50/*: any*/),
        "deployment.currentRevision.presetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPresetValue"
        },
        "deployment.currentRevision.presetValues.runtimeVariantPresetId": (v43/*: any*/),
        "deployment.currentRevision.presetValues.value": (v31/*: any*/),
        "deployment.currentRevision.resourceOpts": (v38/*: any*/),
        "deployment.currentRevision.resourceSlots": (v51/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v52/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v31/*: any*/),
        "deployment.currentRevision.revisionPresetId": (v43/*: any*/),
        "deployment.currentRevision.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "deployment.currentRevision.runtimeVariant.id": (v33/*: any*/),
        "deployment.currentRevision.runtimeVariant.name": (v31/*: any*/),
        "deployment.currentRevision.runtimeVariant.readsVfolderConfigFiles": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.currentRevision.runtimeVariantId": (v43/*: any*/),
        "deployment.currentRevision.startupCommand": (v35/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v40/*: any*/),
        "deployment.desiredState": {
          "enumValues": [
            "READY",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentDesiredState"
        },
        "deployment.entityId": (v32/*: any*/),
        "deployment.id": (v33/*: any*/),
        "deployment.managedBy": {
          "enumValues": [
            "MODEL_DEPLOYMENT"
          ],
          "nullable": true,
          "plural": false,
          "type": "DeploymentManager"
        },
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v33/*: any*/),
        "deployment.project.name": (v31/*: any*/),
        "deployment.project.type": {
          "enumValues": [
            "GENERAL",
            "MODEL_STORE",
            "PERSONAL"
          ],
          "nullable": false,
          "plural": false,
          "type": "ProjectType"
        },
        "deployment.projectId": (v32/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v33/*: any*/),
        "deployment.resourceGroup.name": (v31/*: any*/),
        "deployment.resourceGroupId": (v32/*: any*/),
        "deployment.state": {
          "enumValues": [
            "PENDING",
            "DEPLOYING",
            "ROLLING_BACK",
            "READY",
            "TERMINATING",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentState"
        },
        "deployment.targetRevision": (v34/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v35/*: any*/),
        "deployment.targetRevision.callbackUrl": (v35/*: any*/),
        "deployment.targetRevision.clusterMode": (v36/*: any*/),
        "deployment.targetRevision.clusterSize": (v37/*: any*/),
        "deployment.targetRevision.environ": (v38/*: any*/),
        "deployment.targetRevision.healthCheck": (v39/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v37/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v40/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v40/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v37/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v40/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v31/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v37/*: any*/),
        "deployment.targetRevision.id": (v33/*: any*/),
        "deployment.targetRevision.image": (v41/*: any*/),
        "deployment.targetRevision.image.architecture": (v31/*: any*/),
        "deployment.targetRevision.image.id": (v33/*: any*/),
        "deployment.targetRevision.image.image": (v31/*: any*/),
        "deployment.targetRevision.image.labels": (v42/*: any*/),
        "deployment.targetRevision.image.labels.key": (v31/*: any*/),
        "deployment.targetRevision.image.labels.value": (v31/*: any*/),
        "deployment.targetRevision.image.registryHost": (v31/*: any*/),
        "deployment.targetRevision.image.tag": (v35/*: any*/),
        "deployment.targetRevision.imageId": (v43/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v44/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v31/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v37/*: any*/),
        "deployment.targetRevision.modelDefinition": (v45/*: any*/),
        "deployment.targetRevision.modelMountConfig": (v46/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolderId": (v43/*: any*/),
        "deployment.targetRevision.mounts": (v47/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v35/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v48/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v35/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v43/*: any*/),
        "deployment.targetRevision.ports": (v49/*: any*/),
        "deployment.targetRevision.ports.port": (v37/*: any*/),
        "deployment.targetRevision.ports.protocol": (v50/*: any*/),
        "deployment.targetRevision.resourceOpts": (v38/*: any*/),
        "deployment.targetRevision.resourceSlots": (v51/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v52/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v31/*: any*/),
        "deployment.targetRevision.runtimeVariantId": (v43/*: any*/),
        "deployment.targetRevision.startupCommand": (v35/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v40/*: any*/)
      }
    },
    "name": "DeploymentRevisionHistoryTabTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionHistoryTabTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...DeploymentRevisionHistoryTab_deployment\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  managedBy\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    modelMountConfig {\n      vfolderId\n    }\n    ...DeploymentAddRevisionModal_revisionSource\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on DeploymentRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition\n  image {\n    id\n    name\n    architecture\n  }\n}\n\nfragment DeploymentRevisionHistoryTab_deployment on Deployment {\n  id\n  entityId\n  state\n  desiredState\n  projectId\n  managedBy\n  currentRevision {\n    runtimeVariantId\n    modelDefinition\n    modelMountConfig {\n      vfolderId\n    }\n    id\n  }\n  targetRevision {\n    runtimeVariantId\n    modelDefinition\n    modelMountConfig {\n      vfolderId\n    }\n    id\n  }\n  ...DeploymentAddRevisionModal_deployment\n  ...GeneralDeploymentModal_deployment\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n  runtimeVariantId\n  modelDefinition\n  modelMountConfig {\n    vfolderId\n  }\n}\n"
  }
};
})();

(node as any).hash = "13bde9a43c322a834f4c6d7f5214c933";

export default node;
