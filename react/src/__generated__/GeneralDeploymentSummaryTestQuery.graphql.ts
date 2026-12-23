/**
 * @generated SignedSource<<63cecbde74eb2f72c937600b810e249e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentSummaryTestQuery$variables = Record<PropertyKey, never>;
export type GeneralDeploymentSummaryTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentSummary_deployment">;
  } | null | undefined;
};
export type GeneralDeploymentSummaryTestQuery = {
  response: GeneralDeploymentSummaryTestQuery$data;
  variables: GeneralDeploymentSummaryTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment"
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
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "image",
    "plural": false,
    "selections": [
      (v1/*: any*/),
      (v2/*: any*/),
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
        "kind": "ScalarField",
        "name": "architecture",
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
      }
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
      (v3/*: any*/),
      (v4/*: any*/)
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
      (v3/*: any*/),
      (v4/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v2/*: any*/),
          (v1/*: any*/)
        ],
        "storageKey": null
      }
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
    "concreteType": "DeploymentRevisionPort",
    "kind": "LinkedField",
    "name": "ports",
    "plural": true,
    "selections": [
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
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "path",
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  (v1/*: any*/)
],
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v7 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentRevision"
},
v8 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v9 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "DeploymentHealthCheck"
},
v10 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v11 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v12 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Image"
},
v13 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ImageLabel"
},
v14 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v15 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSON"
},
v16 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "ModelMountConfig"
},
v17 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "VFolder"
},
v18 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v19 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
},
v20 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "DeploymentRevisionMount"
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
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "GeneralDeploymentSummaryTestQuery",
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
            "name": "GeneralDeploymentSummary_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "GeneralDeploymentSummaryTestQuery",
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "url",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "openToPublic",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentAccessTokenPage",
            "kind": "LinkedField",
            "name": "accessTokens",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "totalCount",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ]
  },
  "params": {
    "cacheID": "bcbdd14dc6bde9d27ff637e59c458596",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.accessTokens": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DeploymentAccessTokenPage"
        },
        "deployment.accessTokens.totalCount": (v6/*: any*/),
        "deployment.currentRevision": (v7/*: any*/),
        "deployment.currentRevision.environ": (v8/*: any*/),
        "deployment.currentRevision.healthCheck": (v9/*: any*/),
        "deployment.currentRevision.healthCheck.path": (v10/*: any*/),
        "deployment.currentRevision.id": (v11/*: any*/),
        "deployment.currentRevision.image": (v12/*: any*/),
        "deployment.currentRevision.image.architecture": (v10/*: any*/),
        "deployment.currentRevision.image.id": (v11/*: any*/),
        "deployment.currentRevision.image.labels": (v13/*: any*/),
        "deployment.currentRevision.image.labels.key": (v10/*: any*/),
        "deployment.currentRevision.image.labels.value": (v10/*: any*/),
        "deployment.currentRevision.image.name": (v10/*: any*/),
        "deployment.currentRevision.image.tag": (v14/*: any*/),
        "deployment.currentRevision.modelDefinition": (v15/*: any*/),
        "deployment.currentRevision.modelMountConfig": (v16/*: any*/),
        "deployment.currentRevision.modelMountConfig.mountDestination": (v10/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder": (v17/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.entityId": (v18/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.id": (v11/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolder.name": (v10/*: any*/),
        "deployment.currentRevision.modelMountConfig.vfolderId": (v19/*: any*/),
        "deployment.currentRevision.mounts": (v20/*: any*/),
        "deployment.currentRevision.mounts.mountDestination": (v14/*: any*/),
        "deployment.currentRevision.mounts.vfolderId": (v19/*: any*/),
        "deployment.currentRevision.ports": (v21/*: any*/),
        "deployment.currentRevision.ports.port": (v6/*: any*/),
        "deployment.currentRevision.ports.protocol": (v22/*: any*/),
        "deployment.currentRevision.startupCommand": (v14/*: any*/),
        "deployment.id": (v11/*: any*/),
        "deployment.openToPublic": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.targetRevision": (v7/*: any*/),
        "deployment.targetRevision.environ": (v8/*: any*/),
        "deployment.targetRevision.healthCheck": (v9/*: any*/),
        "deployment.targetRevision.healthCheck.path": (v10/*: any*/),
        "deployment.targetRevision.id": (v11/*: any*/),
        "deployment.targetRevision.image": (v12/*: any*/),
        "deployment.targetRevision.image.architecture": (v10/*: any*/),
        "deployment.targetRevision.image.id": (v11/*: any*/),
        "deployment.targetRevision.image.labels": (v13/*: any*/),
        "deployment.targetRevision.image.labels.key": (v10/*: any*/),
        "deployment.targetRevision.image.labels.value": (v10/*: any*/),
        "deployment.targetRevision.image.name": (v10/*: any*/),
        "deployment.targetRevision.image.tag": (v14/*: any*/),
        "deployment.targetRevision.modelDefinition": (v15/*: any*/),
        "deployment.targetRevision.modelMountConfig": (v16/*: any*/),
        "deployment.targetRevision.modelMountConfig.mountDestination": (v10/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolder": (v17/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolder.entityId": (v18/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolder.id": (v11/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolder.name": (v10/*: any*/),
        "deployment.targetRevision.modelMountConfig.vfolderId": (v19/*: any*/),
        "deployment.targetRevision.mounts": (v20/*: any*/),
        "deployment.targetRevision.mounts.mountDestination": (v14/*: any*/),
        "deployment.targetRevision.mounts.vfolderId": (v19/*: any*/),
        "deployment.targetRevision.ports": (v21/*: any*/),
        "deployment.targetRevision.ports.port": (v6/*: any*/),
        "deployment.targetRevision.ports.protocol": (v22/*: any*/),
        "deployment.targetRevision.startupCommand": (v14/*: any*/),
        "deployment.url": (v14/*: any*/)
      }
    },
    "name": "GeneralDeploymentSummaryTestQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentSummaryTestQuery {\n  deployment(id: \"deployment\") {\n    ...GeneralDeploymentSummary_deployment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentEndpointCard_deployment on Deployment {\n  url\n  openToPublic\n  accessTokens {\n    totalCount\n  }\n}\n\nfragment GeneralDeploymentSummary_deployment on Deployment {\n  currentRevision {\n    image {\n      id\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n    startupCommand\n    environ\n    mounts {\n      vfolderId\n      mountDestination\n    }\n    modelMountConfig {\n      vfolderId\n      mountDestination\n      vfolder {\n        entityId\n        name\n        id\n      }\n    }\n    modelDefinition\n    ports {\n      port\n      protocol\n    }\n    healthCheck {\n      path\n    }\n    id\n  }\n  targetRevision {\n    image {\n      id\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n    startupCommand\n    environ\n    mounts {\n      vfolderId\n      mountDestination\n    }\n    modelMountConfig {\n      vfolderId\n      mountDestination\n      vfolder {\n        entityId\n        name\n        id\n      }\n    }\n    modelDefinition\n    ports {\n      port\n      protocol\n    }\n    healthCheck {\n      path\n    }\n    id\n  }\n  ...DeploymentEndpointCard_deployment\n}\n"
  }
};
})();

(node as any).hash = "2e9489e6a0e5ec968b313ea711c7decd";

export default node;
