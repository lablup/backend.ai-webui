/**
 * @generated SignedSource<<990024a1fdb49645fde61f7045f6414b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentModalTwoRevisionsTestQuery$variables = Record<PropertyKey, never>;
export type GeneralDeploymentModalTwoRevisionsTestQuery$data = {
  readonly deployment: {
    readonly currentRevision: {
      readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentModal_revision">;
    } | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentModal_deployment">;
  } | null | undefined;
  readonly other: {
    readonly currentRevision: {
      readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentModal_revision">;
    } | null | undefined;
  } | null | undefined;
};
export type GeneralDeploymentModalTwoRevisionsTestQuery = {
  response: GeneralDeploymentModalTwoRevisionsTestQuery$data;
  variables: GeneralDeploymentModalTwoRevisionsTestQuery$variables;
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
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": [
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "GeneralDeploymentModal_revision"
    }
  ],
  "storageKey": null
},
v2 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "other-id"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "name",
    "storageKey": null
  },
  (v3/*: any*/)
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v7 = [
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
      (v3/*: any*/)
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
      (v5/*: any*/),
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
      (v5/*: any*/),
      (v6/*: any*/),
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
      (v5/*: any*/),
      (v6/*: any*/)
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
  (v3/*: any*/)
],
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": (v7/*: any*/),
  "storageKey": null
},
v9 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Deployment"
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
  "nullable": false,
  "plural": false,
  "type": "String"
},
v18 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v19 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v20 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v21 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v22 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v23 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v24 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v25 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v26 = {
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
v27 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v28 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v29 = {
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
    "name": "GeneralDeploymentModalTwoRevisionsTestQuery",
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
          },
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      },
      {
        "alias": "other",
        "args": (v2/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"other-id\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "GeneralDeploymentModalTwoRevisionsTestQuery",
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
            "selections": (v4/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": (v4/*: any*/),
            "storageKey": null
          },
          (v8/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": (v7/*: any*/),
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment-id\")"
      },
      {
        "alias": "other",
        "args": (v2/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v8/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": "deployment(id:\"other-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "f0e28594b754ab9a16dfb4b4f160c8a3",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": (v9/*: any*/),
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
        "deployment.currentRevision.healthCheck.path": (v17/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v13/*: any*/),
        "deployment.currentRevision.id": (v18/*: any*/),
        "deployment.currentRevision.image": (v19/*: any*/),
        "deployment.currentRevision.image.architecture": (v17/*: any*/),
        "deployment.currentRevision.image.id": (v18/*: any*/),
        "deployment.currentRevision.image.image": (v17/*: any*/),
        "deployment.currentRevision.image.labels": (v20/*: any*/),
        "deployment.currentRevision.image.labels.key": (v17/*: any*/),
        "deployment.currentRevision.image.labels.value": (v17/*: any*/),
        "deployment.currentRevision.image.registryHost": (v17/*: any*/),
        "deployment.currentRevision.image.tag": (v11/*: any*/),
        "deployment.currentRevision.imageId": (v21/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v22/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v17/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v13/*: any*/),
        "deployment.currentRevision.mounts": (v23/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v11/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v24/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v11/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v21/*: any*/),
        "deployment.currentRevision.ports": (v25/*: any*/),
        "deployment.currentRevision.ports.port": (v13/*: any*/),
        "deployment.currentRevision.ports.protocol": (v26/*: any*/),
        "deployment.currentRevision.resourceOpts": (v14/*: any*/),
        "deployment.currentRevision.resourceSlots": (v27/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v28/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v17/*: any*/),
        "deployment.currentRevision.startupCommand": (v11/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v16/*: any*/),
        "deployment.entityId": (v29/*: any*/),
        "deployment.id": (v18/*: any*/),
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v18/*: any*/),
        "deployment.project.name": (v17/*: any*/),
        "deployment.projectId": (v29/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v18/*: any*/),
        "deployment.resourceGroup.name": (v17/*: any*/),
        "deployment.resourceGroupId": (v29/*: any*/),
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
        "deployment.targetRevision.healthCheck.path": (v17/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v13/*: any*/),
        "deployment.targetRevision.id": (v18/*: any*/),
        "deployment.targetRevision.image": (v19/*: any*/),
        "deployment.targetRevision.image.architecture": (v17/*: any*/),
        "deployment.targetRevision.image.id": (v18/*: any*/),
        "deployment.targetRevision.image.image": (v17/*: any*/),
        "deployment.targetRevision.image.labels": (v20/*: any*/),
        "deployment.targetRevision.image.labels.key": (v17/*: any*/),
        "deployment.targetRevision.image.labels.value": (v17/*: any*/),
        "deployment.targetRevision.image.registryHost": (v17/*: any*/),
        "deployment.targetRevision.image.tag": (v11/*: any*/),
        "deployment.targetRevision.imageId": (v21/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v22/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v17/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v13/*: any*/),
        "deployment.targetRevision.mounts": (v23/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v11/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v24/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v11/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v21/*: any*/),
        "deployment.targetRevision.ports": (v25/*: any*/),
        "deployment.targetRevision.ports.port": (v13/*: any*/),
        "deployment.targetRevision.ports.protocol": (v26/*: any*/),
        "deployment.targetRevision.resourceOpts": (v14/*: any*/),
        "deployment.targetRevision.resourceSlots": (v27/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v28/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v17/*: any*/),
        "deployment.targetRevision.startupCommand": (v11/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v16/*: any*/),
        "other": (v9/*: any*/),
        "other.currentRevision": (v10/*: any*/),
        "other.currentRevision.bootstrapScript": (v11/*: any*/),
        "other.currentRevision.callbackUrl": (v11/*: any*/),
        "other.currentRevision.clusterMode": (v12/*: any*/),
        "other.currentRevision.clusterSize": (v13/*: any*/),
        "other.currentRevision.environ": (v14/*: any*/),
        "other.currentRevision.healthCheck": (v15/*: any*/),
        "other.currentRevision.healthCheck.expectedStatusCode": (v13/*: any*/),
        "other.currentRevision.healthCheck.initialDelay": (v16/*: any*/),
        "other.currentRevision.healthCheck.interval": (v16/*: any*/),
        "other.currentRevision.healthCheck.maxRetries": (v13/*: any*/),
        "other.currentRevision.healthCheck.maxWaitTime": (v16/*: any*/),
        "other.currentRevision.healthCheck.path": (v17/*: any*/),
        "other.currentRevision.healthCheck.port": (v13/*: any*/),
        "other.currentRevision.id": (v18/*: any*/),
        "other.currentRevision.image": (v19/*: any*/),
        "other.currentRevision.image.architecture": (v17/*: any*/),
        "other.currentRevision.image.id": (v18/*: any*/),
        "other.currentRevision.image.image": (v17/*: any*/),
        "other.currentRevision.image.labels": (v20/*: any*/),
        "other.currentRevision.image.labels.key": (v17/*: any*/),
        "other.currentRevision.image.labels.value": (v17/*: any*/),
        "other.currentRevision.image.registryHost": (v17/*: any*/),
        "other.currentRevision.image.tag": (v11/*: any*/),
        "other.currentRevision.imageId": (v21/*: any*/),
        "other.currentRevision.metricsEndpoint": (v22/*: any*/),
        "other.currentRevision.metricsEndpoint.path": (v17/*: any*/),
        "other.currentRevision.metricsEndpoint.port": (v13/*: any*/),
        "other.currentRevision.mounts": (v23/*: any*/),
        "other.currentRevision.mounts.mountDestination": (v11/*: any*/),
        "other.currentRevision.mounts.mountPermission": (v24/*: any*/),
        "other.currentRevision.mounts.subpath": (v11/*: any*/),
        "other.currentRevision.mounts.vfolderId": (v21/*: any*/),
        "other.currentRevision.ports": (v25/*: any*/),
        "other.currentRevision.ports.port": (v13/*: any*/),
        "other.currentRevision.ports.protocol": (v26/*: any*/),
        "other.currentRevision.resourceOpts": (v14/*: any*/),
        "other.currentRevision.resourceSlots": (v27/*: any*/),
        "other.currentRevision.resourceSlots.quantity": (v28/*: any*/),
        "other.currentRevision.resourceSlots.slotName": (v17/*: any*/),
        "other.currentRevision.startupCommand": (v11/*: any*/),
        "other.currentRevision.terminationGracePeriod": (v16/*: any*/),
        "other.id": (v18/*: any*/)
      }
    },
    "name": "GeneralDeploymentModalTwoRevisionsTestQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalTwoRevisionsTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...GeneralDeploymentModal_deployment\n    currentRevision {\n      ...GeneralDeploymentModal_revision\n      id\n    }\n    id\n  }\n  other: deployment(id: \"other-id\") {\n    currentRevision {\n      ...GeneralDeploymentModal_revision\n      id\n    }\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n"
  }
};
})();

(node as any).hash = "1a95d9ae779d618ce44b3ecd6cd40e50";

export default node;
