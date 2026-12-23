/**
 * @generated SignedSource<<6dba83ee7f3a115605c1f2d198eacb20>>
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
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v8 = [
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
      (v7/*: any*/),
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
      (v7/*: any*/)
    ],
    "storageKey": null
  },
  (v3/*: any*/)
],
v9 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": (v8/*: any*/),
  "storageKey": null
},
v10 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Deployment"
},
v11 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v12 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v13 = {
  "enumValues": [
    "SINGLE_NODE",
    "MULTI_NODE"
  ],
  "nullable": false,
  "plural": false,
  "type": "ClusterMode"
},
v14 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v15 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v16 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v17 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Float"
},
v18 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v19 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v20 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v21 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v22 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v23 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentMetricsEndpoint"
},
v24 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v25 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v26 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
},
v27 = {
  "enumValues": [
    "NONE",
    "READ_ONLY",
    "READ_WRITE"
  ],
  "nullable": false,
  "plural": false,
  "type": "VFolderMountPermission"
},
v28 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionPort"
},
v29 = {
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
v30 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v31 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v32 = {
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
          (v9/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": (v8/*: any*/),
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
          (v9/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": "deployment(id:\"other-id\")"
      }
    ]
  },
  "params": {
    "cacheID": "35fabdfd4f9c1592203775f6d3d9aa8f",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": (v10/*: any*/),
        "deployment.currentRevision": (v11/*: any*/),
        "deployment.currentRevision.bootstrapScript": (v12/*: any*/),
        "deployment.currentRevision.callbackUrl": (v12/*: any*/),
        "deployment.currentRevision.clusterMode": (v13/*: any*/),
        "deployment.currentRevision.clusterSize": (v14/*: any*/),
        "deployment.currentRevision.environ": (v15/*: any*/),
        "deployment.currentRevision.healthCheck": (v16/*: any*/),
        "deployment.currentRevision.healthCheck.expectedStatusCode": (v14/*: any*/),
        "deployment.currentRevision.healthCheck.initialDelay": (v17/*: any*/),
        "deployment.currentRevision.healthCheck.interval": (v17/*: any*/),
        "deployment.currentRevision.healthCheck.maxRetries": (v14/*: any*/),
        "deployment.currentRevision.healthCheck.maxWaitTime": (v17/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v18/*: any*/),
        "deployment.currentRevision.healthCheck.port": (v14/*: any*/),
        "deployment.currentRevision.id": (v19/*: any*/),
        "deployment.currentRevision.image": (v20/*: any*/),
        "deployment.currentRevision.image.architecture": (v18/*: any*/),
        "deployment.currentRevision.image.id": (v19/*: any*/),
        "deployment.currentRevision.image.image": (v18/*: any*/),
        "deployment.currentRevision.image.labels": (v21/*: any*/),
        "deployment.currentRevision.image.labels.key": (v18/*: any*/),
        "deployment.currentRevision.image.labels.value": (v18/*: any*/),
        "deployment.currentRevision.image.registryHost": (v18/*: any*/),
        "deployment.currentRevision.image.tag": (v12/*: any*/),
        "deployment.currentRevision.imageId": (v22/*: any*/),
        "deployment.currentRevision.metricsEndpoint": (v23/*: any*/),
        "deployment.currentRevision.metricsEndpoint.path": (v18/*: any*/),
        "deployment.currentRevision.metricsEndpoint.port": (v14/*: any*/),
        "deployment.currentRevision.modelDefinition": (v24/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v25/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v22/*: any*/),
        "deployment.currentRevision.mounts": (v26/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v12/*: any*/),
        "deployment.currentRevision.mounts.mountPermission": (v27/*: any*/),
        "deployment.currentRevision.mounts.subpath": (v12/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v22/*: any*/),
        "deployment.currentRevision.ports": (v28/*: any*/),
        "deployment.currentRevision.ports.port": (v14/*: any*/),
        "deployment.currentRevision.ports.protocol": (v29/*: any*/),
        "deployment.currentRevision.resourceOpts": (v15/*: any*/),
        "deployment.currentRevision.resourceSlots": (v30/*: any*/),
        "deployment.currentRevision.resourceSlots.quantity": (v31/*: any*/),
        "deployment.currentRevision.resourceSlots.slotName": (v18/*: any*/),
        "deployment.currentRevision.runtimeVariantId": (v22/*: any*/),
        "deployment.currentRevision.startupCommand": (v12/*: any*/),
        "deployment.currentRevision.terminationGracePeriod": (v17/*: any*/),
        "deployment.entityId": (v32/*: any*/),
        "deployment.id": (v19/*: any*/),
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v19/*: any*/),
        "deployment.project.name": (v18/*: any*/),
        "deployment.projectId": (v32/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v19/*: any*/),
        "deployment.resourceGroup.name": (v18/*: any*/),
        "deployment.resourceGroupId": (v32/*: any*/),
        "deployment.targetRevision": (v11/*: any*/),
        "deployment.targetRevision.bootstrapScript": (v12/*: any*/),
        "deployment.targetRevision.callbackUrl": (v12/*: any*/),
        "deployment.targetRevision.clusterMode": (v13/*: any*/),
        "deployment.targetRevision.clusterSize": (v14/*: any*/),
        "deployment.targetRevision.environ": (v15/*: any*/),
        "deployment.targetRevision.healthCheck": (v16/*: any*/),
        "deployment.targetRevision.healthCheck.expectedStatusCode": (v14/*: any*/),
        "deployment.targetRevision.healthCheck.initialDelay": (v17/*: any*/),
        "deployment.targetRevision.healthCheck.interval": (v17/*: any*/),
        "deployment.targetRevision.healthCheck.maxRetries": (v14/*: any*/),
        "deployment.targetRevision.healthCheck.maxWaitTime": (v17/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v18/*: any*/),
        "deployment.targetRevision.healthCheck.port": (v14/*: any*/),
        "deployment.targetRevision.id": (v19/*: any*/),
        "deployment.targetRevision.image": (v20/*: any*/),
        "deployment.targetRevision.image.architecture": (v18/*: any*/),
        "deployment.targetRevision.image.id": (v19/*: any*/),
        "deployment.targetRevision.image.image": (v18/*: any*/),
        "deployment.targetRevision.image.labels": (v21/*: any*/),
        "deployment.targetRevision.image.labels.key": (v18/*: any*/),
        "deployment.targetRevision.image.labels.value": (v18/*: any*/),
        "deployment.targetRevision.image.registryHost": (v18/*: any*/),
        "deployment.targetRevision.image.tag": (v12/*: any*/),
        "deployment.targetRevision.imageId": (v22/*: any*/),
        "deployment.targetRevision.metricsEndpoint": (v23/*: any*/),
        "deployment.targetRevision.metricsEndpoint.path": (v18/*: any*/),
        "deployment.targetRevision.metricsEndpoint.port": (v14/*: any*/),
        "deployment.targetRevision.modelDefinition": (v24/*: any*/),
        "deployment.targetRevision.modelMountConfig": (v25/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolderId": (v22/*: any*/),
        "deployment.targetRevision.mounts": (v26/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v12/*: any*/),
        "deployment.targetRevision.mounts.mountPermission": (v27/*: any*/),
        "deployment.targetRevision.mounts.subpath": (v12/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v22/*: any*/),
        "deployment.targetRevision.ports": (v28/*: any*/),
        "deployment.targetRevision.ports.port": (v14/*: any*/),
        "deployment.targetRevision.ports.protocol": (v29/*: any*/),
        "deployment.targetRevision.resourceOpts": (v15/*: any*/),
        "deployment.targetRevision.resourceSlots": (v30/*: any*/),
        "deployment.targetRevision.resourceSlots.quantity": (v31/*: any*/),
        "deployment.targetRevision.resourceSlots.slotName": (v18/*: any*/),
        "deployment.targetRevision.runtimeVariantId": (v22/*: any*/),
        "deployment.targetRevision.startupCommand": (v12/*: any*/),
        "deployment.targetRevision.terminationGracePeriod": (v17/*: any*/),
        "other": (v10/*: any*/),
        "other.currentRevision": (v11/*: any*/),
        "other.currentRevision.bootstrapScript": (v12/*: any*/),
        "other.currentRevision.callbackUrl": (v12/*: any*/),
        "other.currentRevision.clusterMode": (v13/*: any*/),
        "other.currentRevision.clusterSize": (v14/*: any*/),
        "other.currentRevision.environ": (v15/*: any*/),
        "other.currentRevision.healthCheck": (v16/*: any*/),
        "other.currentRevision.healthCheck.expectedStatusCode": (v14/*: any*/),
        "other.currentRevision.healthCheck.initialDelay": (v17/*: any*/),
        "other.currentRevision.healthCheck.interval": (v17/*: any*/),
        "other.currentRevision.healthCheck.maxRetries": (v14/*: any*/),
        "other.currentRevision.healthCheck.maxWaitTime": (v17/*: any*/),
        "other.currentRevision.healthCheck.path": (v18/*: any*/),
        "other.currentRevision.healthCheck.port": (v14/*: any*/),
        "other.currentRevision.id": (v19/*: any*/),
        "other.currentRevision.image": (v20/*: any*/),
        "other.currentRevision.image.architecture": (v18/*: any*/),
        "other.currentRevision.image.id": (v19/*: any*/),
        "other.currentRevision.image.image": (v18/*: any*/),
        "other.currentRevision.image.labels": (v21/*: any*/),
        "other.currentRevision.image.labels.key": (v18/*: any*/),
        "other.currentRevision.image.labels.value": (v18/*: any*/),
        "other.currentRevision.image.registryHost": (v18/*: any*/),
        "other.currentRevision.image.tag": (v12/*: any*/),
        "other.currentRevision.imageId": (v22/*: any*/),
        "other.currentRevision.metricsEndpoint": (v23/*: any*/),
        "other.currentRevision.metricsEndpoint.path": (v18/*: any*/),
        "other.currentRevision.metricsEndpoint.port": (v14/*: any*/),
        "other.currentRevision.modelDefinition": (v24/*: any*/),
        "other.currentRevision.modelMountConfig": (v25/*: any*/),
        "other.currentRevision.modelMountConfig.vfolderId": (v22/*: any*/),
        "other.currentRevision.mounts": (v26/*: any*/),
        "other.currentRevision.mounts.mountDestination": (v12/*: any*/),
        "other.currentRevision.mounts.mountPermission": (v27/*: any*/),
        "other.currentRevision.mounts.subpath": (v12/*: any*/),
        "other.currentRevision.mounts.vfolderId": (v22/*: any*/),
        "other.currentRevision.ports": (v28/*: any*/),
        "other.currentRevision.ports.port": (v14/*: any*/),
        "other.currentRevision.ports.protocol": (v29/*: any*/),
        "other.currentRevision.resourceOpts": (v15/*: any*/),
        "other.currentRevision.resourceSlots": (v30/*: any*/),
        "other.currentRevision.resourceSlots.quantity": (v31/*: any*/),
        "other.currentRevision.resourceSlots.slotName": (v18/*: any*/),
        "other.currentRevision.runtimeVariantId": (v22/*: any*/),
        "other.currentRevision.startupCommand": (v12/*: any*/),
        "other.currentRevision.terminationGracePeriod": (v17/*: any*/),
        "other.id": (v19/*: any*/)
      }
    },
    "name": "GeneralDeploymentModalTwoRevisionsTestQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalTwoRevisionsTestQuery {\n  deployment(id: \"deployment-id\") {\n    ...GeneralDeploymentModal_deployment\n    currentRevision {\n      ...GeneralDeploymentModal_revision\n      id\n    }\n    id\n  }\n  other: deployment(id: \"other-id\") {\n    currentRevision {\n      ...GeneralDeploymentModal_revision\n      id\n    }\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n  runtimeVariantId\n  modelDefinition\n  modelMountConfig {\n    vfolderId\n  }\n}\n"
  }
};
})();

(node as any).hash = "1a95d9ae779d618ce44b3ecd6cd40e50";

export default node;
