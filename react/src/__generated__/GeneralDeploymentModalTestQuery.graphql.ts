/**
 * @generated SignedSource<<9409cdcaae380970b1e561041aacd627>>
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
v5 = [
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
v6 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v7 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v8 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v9 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v10 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v11 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v12 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v13 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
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
  "type": "Image"
},
v16 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v17 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v18 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v19 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v20 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v21 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v22 = {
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
v23 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v24 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v25 = {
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
            "selections": (v5/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          },
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "2792503c4c749c543a8a51034f488579",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.currentRevision": (v6/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v7/*: any*/),
        "deployment.currentRevision.callbackUrl": (v7/*: any*/),
        "deployment.currentRevision.clusterMode": (v8/*: any*/),
        "deployment.currentRevision.clusterSize": (v9/*: any*/),
        "deployment.currentRevision.environ": (v10/*: any*/),
        "deployment.currentRevision.healthCheck": (v11/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v9/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v12/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v12/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v9/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v12/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v13/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v9/*: any*/),
        "deployment.currentRevision.id": (v14/*: any*/),
        "deployment.currentRevision.image": (v15/*: any*/),
        "deployment.currentRevision.image.architecture": (v13/*: any*/),
        "deployment.currentRevision.image.id": (v14/*: any*/),
        "deployment.currentRevision.image.image": (v13/*: any*/),
        "deployment.currentRevision.image.labels": (v16/*: any*/),
        "deployment.currentRevision.image.labels.key": (v13/*: any*/),
        "deployment.currentRevision.image.labels.value": (v13/*: any*/),
        "deployment.currentRevision.image.registryHost": (v13/*: any*/),
        "deployment.currentRevision.image.tag": (v7/*: any*/),
        "deployment.currentRevision.imageId": (v17/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v18/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v13/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v9/*: any*/),
        "deployment.currentRevision.mounts": (v19/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v7/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v20/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v7/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v17/*: any*/),
        "deployment.currentRevision.ports": (v21/*: any*/),
        "deployment.currentRevision.ports.port": (v9/*: any*/),
        "deployment.currentRevision.ports.protocol": (v22/*: any*/),
        "deployment.currentRevision.resourceOpts": (v10/*: any*/),
        "deployment.currentRevision.resourceSlots": (v23/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v24/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v13/*: any*/),
        "deployment.currentRevision.startupCommand": (v7/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v12/*: any*/),
        "deployment.entityId": (v25/*: any*/),
        "deployment.id": (v14/*: any*/),
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v14/*: any*/),
        "deployment.project.name": (v13/*: any*/),
        "deployment.projectId": (v25/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v14/*: any*/),
        "deployment.resourceGroup.name": (v13/*: any*/),
        "deployment.resourceGroupId": (v25/*: any*/),
        "deployment.targetRevision": (v6/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v7/*: any*/),
        "deployment.targetRevision.callbackUrl": (v7/*: any*/),
        "deployment.targetRevision.clusterMode": (v8/*: any*/),
        "deployment.targetRevision.clusterSize": (v9/*: any*/),
        "deployment.targetRevision.environ": (v10/*: any*/),
        "deployment.targetRevision.healthCheck": (v11/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v9/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v12/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v12/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v9/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v12/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v13/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v9/*: any*/),
        "deployment.targetRevision.id": (v14/*: any*/),
        "deployment.targetRevision.image": (v15/*: any*/),
        "deployment.targetRevision.image.architecture": (v13/*: any*/),
        "deployment.targetRevision.image.id": (v14/*: any*/),
        "deployment.targetRevision.image.image": (v13/*: any*/),
        "deployment.targetRevision.image.labels": (v16/*: any*/),
        "deployment.targetRevision.image.labels.key": (v13/*: any*/),
        "deployment.targetRevision.image.labels.value": (v13/*: any*/),
        "deployment.targetRevision.image.registryHost": (v13/*: any*/),
        "deployment.targetRevision.image.tag": (v7/*: any*/),
        "deployment.targetRevision.imageId": (v17/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v18/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v13/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v9/*: any*/),
        "deployment.targetRevision.mounts": (v19/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v7/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v20/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v7/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v17/*: any*/),
        "deployment.targetRevision.ports": (v21/*: any*/),
        "deployment.targetRevision.ports.port": (v9/*: any*/),
        "deployment.targetRevision.ports.protocol": (v22/*: any*/),
        "deployment.targetRevision.resourceOpts": (v10/*: any*/),
        "deployment.targetRevision.resourceSlots": (v23/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v24/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v13/*: any*/),
        "deployment.targetRevision.startupCommand": (v7/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v12/*: any*/)
      }
    },
    "name": "GeneralDeploymentModalTestQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...GeneralDeploymentModal_deployment\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n"
  }
};
})();

(node as any).hash = "137cb5a18a93304ea289bfbdee145186";

export default node;
