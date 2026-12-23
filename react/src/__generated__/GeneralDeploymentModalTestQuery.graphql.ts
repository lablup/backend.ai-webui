/**
 * @generated SignedSource<<0384b6d858d1f3c2a1feaae9151c3598>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentModalTestQuery$variables = Record<PropertyKey, never>;
export type GeneralDeploymentModalTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentModal_deployment">;
  } | null | undefined;
};
export type GeneralDeploymentModalTestQuery = {
  response: GeneralDeploymentModalTestQuery$data;
  variables: GeneralDeploymentModalTestQuery$variables;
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
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "name",
    "storageKey": null
  },
  (v1/*: any*/)
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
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
      (v3/*: any*/),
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
      (v3/*: any*/),
      (v4/*: any*/),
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
      (v3/*: any*/),
      (v4/*: any*/)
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
      (v5/*: any*/),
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
    "kind": "ScalarField",
    "name": "modelDefinition",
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
      (v5/*: any*/)
    ],
    "storageKey": null
  },
  (v1/*: any*/)
],
v7 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v8 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v9 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v10 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v11 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v12 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v13 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v14 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v15 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v16 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v17 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v18 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v19 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v20 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v21 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v22 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v23 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v24 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v25 = {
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
v26 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v27 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v28 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "GeneralDeploymentModalTestQuery",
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
            "name": "GeneralDeploymentModal_deployment"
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
    "name": "GeneralDeploymentModalTestQuery",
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
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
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
            "name": "resourceGroupId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": (v2/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": (v2/*: any*/),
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
          },
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "0d31b19c282edfb4113eed3e74220742",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.currentRevision": (v7/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v8/*: any*/),
        "deployment.currentRevision.callbackUrl": (v8/*: any*/),
        "deployment.currentRevision.clusterMode": (v9/*: any*/),
        "deployment.currentRevision.clusterSize": (v10/*: any*/),
        "deployment.currentRevision.environ": (v11/*: any*/),
        "deployment.currentRevision.healthCheck": (v12/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v10/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v10/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v14/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v10/*: any*/),
        "deployment.currentRevision.id": (v15/*: any*/),
        "deployment.currentRevision.image": (v16/*: any*/),
        "deployment.currentRevision.image.architecture": (v14/*: any*/),
        "deployment.currentRevision.image.id": (v15/*: any*/),
        "deployment.currentRevision.image.image": (v14/*: any*/),
        "deployment.currentRevision.image.labels": (v17/*: any*/),
        "deployment.currentRevision.image.labels.key": (v14/*: any*/),
        "deployment.currentRevision.image.labels.value": (v14/*: any*/),
        "deployment.currentRevision.image.registryHost": (v14/*: any*/),
        "deployment.currentRevision.image.tag": (v8/*: any*/),
        "deployment.currentRevision.imageId": (v18/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v19/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v14/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v10/*: any*/),
        "deployment.currentRevision.modelDefinition": (v20/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v21/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v18/*: any*/),
        "deployment.currentRevision.mounts": (v22/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v8/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v23/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v8/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v18/*: any*/),
        "deployment.currentRevision.ports": (v24/*: any*/),
        "deployment.currentRevision.ports.port": (v10/*: any*/),
        "deployment.currentRevision.ports.protocol": (v25/*: any*/),
        "deployment.currentRevision.resourceOpts": (v11/*: any*/),
        "deployment.currentRevision.resourceSlots": (v26/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v27/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v14/*: any*/),
        "deployment.currentRevision.runtimeVariantId": (v18/*: any*/),
        "deployment.currentRevision.startupCommand": (v8/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v13/*: any*/),
        "deployment.entityId": (v28/*: any*/),
        "deployment.id": (v15/*: any*/),
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v15/*: any*/),
        "deployment.project.name": (v14/*: any*/),
        "deployment.projectId": (v28/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v15/*: any*/),
        "deployment.resourceGroup.name": (v14/*: any*/),
        "deployment.resourceGroupId": (v28/*: any*/),
        "deployment.targetRevision": (v7/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v8/*: any*/),
        "deployment.targetRevision.callbackUrl": (v8/*: any*/),
        "deployment.targetRevision.clusterMode": (v9/*: any*/),
        "deployment.targetRevision.clusterSize": (v10/*: any*/),
        "deployment.targetRevision.environ": (v11/*: any*/),
        "deployment.targetRevision.healthCheck": (v12/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v10/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v10/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v14/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v10/*: any*/),
        "deployment.targetRevision.id": (v15/*: any*/),
        "deployment.targetRevision.image": (v16/*: any*/),
        "deployment.targetRevision.image.architecture": (v14/*: any*/),
        "deployment.targetRevision.image.id": (v15/*: any*/),
        "deployment.targetRevision.image.image": (v14/*: any*/),
        "deployment.targetRevision.image.labels": (v17/*: any*/),
        "deployment.targetRevision.image.labels.key": (v14/*: any*/),
        "deployment.targetRevision.image.labels.value": (v14/*: any*/),
        "deployment.targetRevision.image.registryHost": (v14/*: any*/),
        "deployment.targetRevision.image.tag": (v8/*: any*/),
        "deployment.targetRevision.imageId": (v18/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v19/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v14/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v10/*: any*/),
        "deployment.targetRevision.modelDefinition": (v20/*: any*/),
        "deployment.targetRevision.modelMountConfig": (v21/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolderId": (v18/*: any*/),
        "deployment.targetRevision.mounts": (v22/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v8/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v23/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v8/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v18/*: any*/),
        "deployment.targetRevision.ports": (v24/*: any*/),
        "deployment.targetRevision.ports.port": (v10/*: any*/),
        "deployment.targetRevision.ports.protocol": (v25/*: any*/),
        "deployment.targetRevision.resourceOpts": (v11/*: any*/),
        "deployment.targetRevision.resourceSlots": (v26/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v27/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v14/*: any*/),
        "deployment.targetRevision.runtimeVariantId": (v18/*: any*/),
        "deployment.targetRevision.startupCommand": (v8/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v13/*: any*/)
      }
    },
    "name": "GeneralDeploymentModalTestQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...GeneralDeploymentModal_deployment\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n  runtimeVariantId\n  modelDefinition\n  modelMountConfig {\n    vfolderId\n  }\n}\n"
  }
};
})();

(node as any).hash = "137cb5a18a93304ea289bfbdee145186";

export default node;
