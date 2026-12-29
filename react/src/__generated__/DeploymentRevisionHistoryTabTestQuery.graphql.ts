/**
 * @generated SignedSource<<e2472251b339b5e77671c77f87367972>>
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
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterMode",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterSize",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceOpts",
  "storageKey": null
},
v10 = {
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
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionMount",
  "kind": "LinkedField",
  "name": "mounts",
  "plural": true,
  "selections": [
    (v4/*: any*/),
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "mountPermission",
      "storageKey": null
    },
    (v6/*: any*/)
  ],
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "environ",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryHost",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "image",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
},
v18 = {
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
    (v13/*: any*/)
  ],
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "imageId",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startupCommand",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionPort",
  "kind": "LinkedField",
  "name": "ports",
  "plural": true,
  "selections": [
    (v21/*: any*/),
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
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentHealthCheck",
  "kind": "LinkedField",
  "name": "healthCheck",
  "plural": false,
  "selections": [
    (v21/*: any*/),
    (v23/*: any*/),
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
v25 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentMetricsEndpoint",
  "kind": "LinkedField",
  "name": "metricsEndpoint",
  "plural": false,
  "selections": [
    (v21/*: any*/),
    (v23/*: any*/)
  ],
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "bootstrapScript",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "callbackUrl",
  "storageKey": null
},
v28 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "terminationGracePeriod",
  "storageKey": null
},
v29 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v30 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v31 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v32 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v33 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v34 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v35 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v36 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v37 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v38 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v39 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v40 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v41 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v42 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v43 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v44 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v45 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v46 = {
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
v47 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v48 = {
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
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v3/*: any*/),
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
              (v3/*: any*/),
              (v1/*: any*/)
            ],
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
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelMountConfig",
                "kind": "LinkedField",
                "name": "modelMountConfig",
                "plural": false,
                "selections": [
                  (v4/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "VFolder",
                    "kind": "LinkedField",
                    "name": "vfolder",
                    "plural": false,
                    "selections": [
                      (v2/*: any*/),
                      (v3/*: any*/),
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "definitionPath",
                    "storageKey": null
                  },
                  (v6/*: any*/)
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
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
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
                  (v3/*: any*/),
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
              (v12/*: any*/),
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
                  (v13/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "modelDefinition",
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
                  (v3/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/)
                ],
                "storageKey": null
              },
              (v1/*: any*/),
              (v19/*: any*/),
              (v20/*: any*/),
              (v22/*: any*/),
              (v24/*: any*/),
              (v25/*: any*/),
              (v26/*: any*/),
              (v27/*: any*/),
              (v28/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupId",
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
              (v19/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Image",
                "kind": "LinkedField",
                "name": "image",
                "plural": false,
                "selections": [
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v1/*: any*/)
                ],
                "storageKey": null
              },
              (v20/*: any*/),
              (v22/*: any*/),
              (v24/*: any*/),
              (v25/*: any*/),
              (v12/*: any*/),
              (v11/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v10/*: any*/),
              (v9/*: any*/),
              (v26/*: any*/),
              (v27/*: any*/),
              (v28/*: any*/),
              (v1/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "25d19fa37d83ac1a3e47eeb5720ba746",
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
        "deployment.creator.email": (v29/*: any*/),
        "deployment.creator.entityId": (v30/*: any*/),
        "deployment.creator.id": (v31/*: any*/),
        "deployment.currentRevision": (v32/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v33/*: any*/),
        "deployment.currentRevision.callbackUrl": (v33/*: any*/),
        "deployment.currentRevision.clusterMode": (v34/*: any*/),
        "deployment.currentRevision.clusterSize": (v35/*: any*/),
        "deployment.currentRevision.environ": (v36/*: any*/),
        "deployment.currentRevision.healthCheck": (v37/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v35/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v38/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v38/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v35/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v38/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v29/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v35/*: any*/),
        "deployment.currentRevision.id": (v31/*: any*/),
        "deployment.currentRevision.image": (v39/*: any*/),
        "deployment.currentRevision.image.architecture": (v29/*: any*/),
        "deployment.currentRevision.image.id": (v31/*: any*/),
        "deployment.currentRevision.image.image": (v29/*: any*/),
        "deployment.currentRevision.image.labels": (v40/*: any*/),
        "deployment.currentRevision.image.labels.key": (v29/*: any*/),
        "deployment.currentRevision.image.labels.value": (v29/*: any*/),
        "deployment.currentRevision.image.name": (v29/*: any*/),
        "deployment.currentRevision.image.registryHost": (v29/*: any*/),
        "deployment.currentRevision.image.tag": (v33/*: any*/),
        "deployment.currentRevision.imageId": (v41/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v42/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v29/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v35/*: any*/),
        "deployment.currentRevision.modelDefinition": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "JSON"
        },
        "deployment.currentRevision.modelMountConfig": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelMountConfig"
        },
        "deployment.currentRevision.modelMountConfig.definitionPath": (v33/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v29/*: any*/),
        "deployment.currentRevision.modelMountConfig.subpath": (v33/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "deployment.currentRevision.modelMountConfig.vfolder.entityId": (v30/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v31/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v29/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v41/*: any*/),
        "deployment.currentRevision.mounts": (v43/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v33/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v44/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v33/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v41/*: any*/),
        "deployment.currentRevision.ports": (v45/*: any*/),
        "deployment.currentRevision.ports.port": (v35/*: any*/),
        "deployment.currentRevision.ports.protocol": (v46/*: any*/),
        "deployment.currentRevision.presetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPresetValue"
        },
        "deployment.currentRevision.presetValues.runtimeVariantPresetId": (v41/*: any*/),
        "deployment.currentRevision.presetValues.value": (v29/*: any*/),
        "deployment.currentRevision.resourceOpts": (v36/*: any*/),
        "deployment.currentRevision.resourceSlots": (v47/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v48/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v29/*: any*/),
        "deployment.currentRevision.revisionPresetId": (v41/*: any*/),
        "deployment.currentRevision.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "deployment.currentRevision.runtimeVariant.id": (v31/*: any*/),
        "deployment.currentRevision.runtimeVariant.name": (v29/*: any*/),
        "deployment.currentRevision.runtimeVariant.readsVfolderConfigFiles": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.currentRevision.runtimeVariantId": (v41/*: any*/),
        "deployment.currentRevision.startupCommand": (v33/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v38/*: any*/),
        "deployment.desiredState": {
          "enumValues": [
            "READY",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentDesiredState"
        },
        "deployment.entityId": (v30/*: any*/),
        "deployment.id": (v31/*: any*/),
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
        "deployment.project.id": (v31/*: any*/),
        "deployment.project.name": (v29/*: any*/),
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
        "deployment.projectId": (v30/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v31/*: any*/),
        "deployment.resourceGroup.name": (v29/*: any*/),
        "deployment.resourceGroupId": (v30/*: any*/),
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
        "deployment.targetRevision": (v32/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v33/*: any*/),
        "deployment.targetRevision.callbackUrl": (v33/*: any*/),
        "deployment.targetRevision.clusterMode": (v34/*: any*/),
        "deployment.targetRevision.clusterSize": (v35/*: any*/),
        "deployment.targetRevision.environ": (v36/*: any*/),
        "deployment.targetRevision.healthCheck": (v37/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v35/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v38/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v38/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v35/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v38/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v29/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v35/*: any*/),
        "deployment.targetRevision.id": (v31/*: any*/),
        "deployment.targetRevision.image": (v39/*: any*/),
        "deployment.targetRevision.image.architecture": (v29/*: any*/),
        "deployment.targetRevision.image.id": (v31/*: any*/),
        "deployment.targetRevision.image.image": (v29/*: any*/),
        "deployment.targetRevision.image.labels": (v40/*: any*/),
        "deployment.targetRevision.image.labels.key": (v29/*: any*/),
        "deployment.targetRevision.image.labels.value": (v29/*: any*/),
        "deployment.targetRevision.image.registryHost": (v29/*: any*/),
        "deployment.targetRevision.image.tag": (v33/*: any*/),
        "deployment.targetRevision.imageId": (v41/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v42/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v29/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v35/*: any*/),
        "deployment.targetRevision.mounts": (v43/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v33/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v44/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v33/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v41/*: any*/),
        "deployment.targetRevision.ports": (v45/*: any*/),
        "deployment.targetRevision.ports.port": (v35/*: any*/),
        "deployment.targetRevision.ports.protocol": (v46/*: any*/),
        "deployment.targetRevision.resourceOpts": (v36/*: any*/),
        "deployment.targetRevision.resourceSlots": (v47/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v48/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v29/*: any*/),
        "deployment.targetRevision.startupCommand": (v33/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v38/*: any*/)
      }
    },
    "name": "DeploymentRevisionHistoryTabTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionHistoryTabTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...DeploymentRevisionHistoryTab_deployment\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  managedBy\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    modelMountConfig {\n      vfolderId\n    }\n    ...DeploymentAddRevisionModal_revisionSource\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on DeploymentRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition\n  image {\n    id\n    name\n    architecture\n  }\n}\n\nfragment DeploymentRevisionHistoryTab_deployment on Deployment {\n  id\n  entityId\n  state\n  desiredState\n  projectId\n  managedBy\n  ...DeploymentAddRevisionModal_deployment\n  ...GeneralDeploymentModal_deployment\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n"
  }
};
})();

(node as any).hash = "13bde9a43c322a834f4c6d7f5214c933";

export default node;
