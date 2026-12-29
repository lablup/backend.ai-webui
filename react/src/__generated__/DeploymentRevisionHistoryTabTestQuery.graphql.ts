/**
 * @generated SignedSource<<98847c9d08093820548ec7351ad6d7ad>>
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
  "name": "port",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v6 = [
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
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "image",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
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
      },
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "key",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "value",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v1/*: any*/)
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "startupCommand",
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
      (v4/*: any*/),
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
      (v4/*: any*/),
      (v5/*: any*/),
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
      (v4/*: any*/),
      (v5/*: any*/)
    ],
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
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "vfolderId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "mountDestination",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "mountPermission",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "subpath",
        "storageKey": null
      }
    ],
    "storageKey": null
  },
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
  },
  (v1/*: any*/)
],
v7 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v8 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v9 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v10 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v11 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v12 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v13 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v14 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v15 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v16 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v17 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v18 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v19 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v20 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v21 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v22 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v23 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v24 = {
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
v25 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v26 = {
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
            "kind": "ScalarField",
            "name": "resourceGroupId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": (v6/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": (v6/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "f1c03f44fe01df0dbdbc1766c37fa5ee",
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
        "deployment.creator.email": (v7/*: any*/),
        "deployment.creator.entityId": (v8/*: any*/),
        "deployment.creator.id": (v9/*: any*/),
        "deployment.currentRevision": (v10/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v11/*: any*/),
        "deployment.currentRevision.callbackUrl": (v11/*: any*/),
        "deployment.currentRevision.clusterMode": (v12/*: any*/),
        "deployment.currentRevision.clusterSize": (v13/*: any*/),
        "deployment.currentRevision.environ": (v14/*: any*/),
        "deployment.currentRevision.healthCheck": (v15/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v16/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v16/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v16/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v7/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v13/*: any*/),
        "deployment.currentRevision.id": (v9/*: any*/),
        "deployment.currentRevision.image": (v17/*: any*/),
        "deployment.currentRevision.image.architecture": (v7/*: any*/),
        "deployment.currentRevision.image.id": (v9/*: any*/),
        "deployment.currentRevision.image.image": (v7/*: any*/),
        "deployment.currentRevision.image.labels": (v18/*: any*/),
        "deployment.currentRevision.image.labels.key": (v7/*: any*/),
        "deployment.currentRevision.image.labels.value": (v7/*: any*/),
        "deployment.currentRevision.image.registryHost": (v7/*: any*/),
        "deployment.currentRevision.image.tag": (v11/*: any*/),
        "deployment.currentRevision.imageId": (v19/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v20/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v7/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v13/*: any*/),
        "deployment.currentRevision.mounts": (v21/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v11/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v22/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v11/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v19/*: any*/),
        "deployment.currentRevision.ports": (v23/*: any*/),
        "deployment.currentRevision.ports.port": (v13/*: any*/),
        "deployment.currentRevision.ports.protocol": (v24/*: any*/),
        "deployment.currentRevision.resourceOpts": (v14/*: any*/),
        "deployment.currentRevision.resourceSlots": (v25/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v26/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v7/*: any*/),
        "deployment.currentRevision.startupCommand": (v11/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v16/*: any*/),
        "deployment.desiredState": {
          "enumValues": [
            "READY",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentDesiredState"
        },
        "deployment.entityId": (v8/*: any*/),
        "deployment.id": (v9/*: any*/),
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
        "deployment.project.id": (v9/*: any*/),
        "deployment.project.name": (v7/*: any*/),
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
        "deployment.projectId": (v8/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v9/*: any*/),
        "deployment.resourceGroup.name": (v7/*: any*/),
        "deployment.resourceGroupId": (v8/*: any*/),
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
        "deployment.targetRevision": (v10/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v11/*: any*/),
        "deployment.targetRevision.callbackUrl": (v11/*: any*/),
        "deployment.targetRevision.clusterMode": (v12/*: any*/),
        "deployment.targetRevision.clusterSize": (v13/*: any*/),
        "deployment.targetRevision.environ": (v14/*: any*/),
        "deployment.targetRevision.healthCheck": (v15/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v16/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v16/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v16/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v7/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v13/*: any*/),
        "deployment.targetRevision.id": (v9/*: any*/),
        "deployment.targetRevision.image": (v17/*: any*/),
        "deployment.targetRevision.image.architecture": (v7/*: any*/),
        "deployment.targetRevision.image.id": (v9/*: any*/),
        "deployment.targetRevision.image.image": (v7/*: any*/),
        "deployment.targetRevision.image.labels": (v18/*: any*/),
        "deployment.targetRevision.image.labels.key": (v7/*: any*/),
        "deployment.targetRevision.image.labels.value": (v7/*: any*/),
        "deployment.targetRevision.image.registryHost": (v7/*: any*/),
        "deployment.targetRevision.image.tag": (v11/*: any*/),
        "deployment.targetRevision.imageId": (v19/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v20/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v7/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v13/*: any*/),
        "deployment.targetRevision.mounts": (v21/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v11/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v22/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v11/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v19/*: any*/),
        "deployment.targetRevision.ports": (v23/*: any*/),
        "deployment.targetRevision.ports.port": (v13/*: any*/),
        "deployment.targetRevision.ports.protocol": (v24/*: any*/),
        "deployment.targetRevision.resourceOpts": (v14/*: any*/),
        "deployment.targetRevision.resourceSlots": (v25/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v26/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v7/*: any*/),
        "deployment.targetRevision.startupCommand": (v11/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v16/*: any*/)
      }
    },
    "name": "DeploymentRevisionHistoryTabTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionHistoryTabTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...DeploymentRevisionHistoryTab_deployment\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment DeploymentRevisionHistoryTab_deployment on Deployment {\n  id\n  entityId\n  state\n  desiredState\n  projectId\n  managedBy\n  ...DeploymentAddRevisionModal_deployment\n  ...GeneralDeploymentModal_deployment\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n"
  }
};
})();

(node as any).hash = "13bde9a43c322a834f4c6d7f5214c933";

export default node;
