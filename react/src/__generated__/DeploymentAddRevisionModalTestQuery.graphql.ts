/**
 * @generated SignedSource<<7702e288a560e34b463c25d4a37ff332>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAddRevisionModalTestQuery$variables = {
  id: string;
};
export type DeploymentAddRevisionModalTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_deployment">;
  } | null | undefined;
  readonly modelDeployment: {
    readonly currentRevision: {
      readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_revisionSource">;
    } | null | undefined;
  } | null | undefined;
};
export type DeploymentAddRevisionModalTestQuery = {
  response: DeploymentAddRevisionModalTestQuery$data;
  variables: DeploymentAddRevisionModalTestQuery$variables;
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
  "name": "name",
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
  "name": "mountDestination",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v8 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v9 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v10 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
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
  "type": "String"
},
v13 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentAddRevisionModal_deployment"
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "modelDeployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "DeploymentAddRevisionModal_revisionSource"
              }
            ],
            "storageKey": null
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
    "name": "DeploymentAddRevisionModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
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
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "type",
                "storageKey": null
              },
              (v2/*: any*/)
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
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              (v2/*: any*/)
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
              (v4/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "modelDeployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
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
                "kind": "ScalarField",
                "name": "resourceOpts",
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
                "concreteType": "DeploymentRevisionMount",
                "kind": "LinkedField",
                "name": "mounts",
                "plural": true,
                "selections": [
                  (v5/*: any*/),
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "mountPermission",
                    "storageKey": null
                  },
                  (v7/*: any*/)
                ],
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
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v4/*: any*/),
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
                      (v3/*: any*/),
                      (v4/*: any*/),
                      (v2/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "definitionPath",
                    "storageKey": null
                  },
                  (v7/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "modelDefinitionOverride",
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
                  (v2/*: any*/),
                  (v4/*: any*/),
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
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "dc8f40f50bdba2b4b49a862e758d83c0",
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
        "deployment.creator.email": (v8/*: any*/),
        "deployment.creator.entityId": (v9/*: any*/),
        "deployment.creator.id": (v10/*: any*/),
        "deployment.entityId": (v9/*: any*/),
        "deployment.id": (v10/*: any*/),
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v10/*: any*/),
        "deployment.project.name": (v8/*: any*/),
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
        "deployment.projectId": (v9/*: any*/),
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v10/*: any*/),
        "deployment.resourceGroup.name": (v8/*: any*/),
        "modelDeployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelDeployment"
        },
        "modelDeployment.currentRevision": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelRevision"
        },
        "modelDeployment.currentRevision.clusterMode": {
          "enumValues": [
            "SINGLE_NODE",
            "MULTI_NODE"
          ],
          "nullable": false,
          "plural": false,
          "type": "ClusterMode"
        },
        "modelDeployment.currentRevision.clusterSize": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "modelDeployment.currentRevision.environ": (v11/*: any*/),
        "modelDeployment.currentRevision.id": (v10/*: any*/),
        "modelDeployment.currentRevision.image": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Image"
        },
        "modelDeployment.currentRevision.image.architecture": (v8/*: any*/),
        "modelDeployment.currentRevision.image.id": (v10/*: any*/),
        "modelDeployment.currentRevision.image.name": (v8/*: any*/),
        "modelDeployment.currentRevision.modelDefinitionOverride": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "JSON"
        },
        "modelDeployment.currentRevision.modelMountConfig": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ModelMountConfig"
        },
        "modelDeployment.currentRevision.modelMountConfig.definitionPath": (v12/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.mountDestination": (v8/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.subpath": (v12/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "modelDeployment.currentRevision.modelMountConfig.vfolder.entityId": (v9/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder.id": (v10/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder.name": (v8/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolderId": (v13/*: any*/),
        "modelDeployment.currentRevision.mounts": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionMount"
        },
        "modelDeployment.currentRevision.mounts.mountDestination": (v12/*: any*/),
        "modelDeployment.currentRevision.mounts.mountPermission": {
          "enumValues": [
            "NONE",
            "READ_ONLY",
            "READ_WRITE"
          ],
          "nullable": false,
          "plural": false,
          "type": "VFolderMountPermission"
        },
        "modelDeployment.currentRevision.mounts.subpath": (v12/*: any*/),
        "modelDeployment.currentRevision.mounts.vfolderId": (v13/*: any*/),
        "modelDeployment.currentRevision.presetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPresetValue"
        },
        "modelDeployment.currentRevision.presetValues.runtimeVariantPresetId": (v13/*: any*/),
        "modelDeployment.currentRevision.presetValues.value": (v8/*: any*/),
        "modelDeployment.currentRevision.resourceOpts": (v11/*: any*/),
        "modelDeployment.currentRevision.resourceSlots": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ResourceSlotQuantity"
        },
        "modelDeployment.currentRevision.resourceSlots.quantity": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Decimal"
        },
        "modelDeployment.currentRevision.resourceSlots.slotName": (v8/*: any*/),
        "modelDeployment.currentRevision.revisionPresetId": (v13/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "modelDeployment.currentRevision.runtimeVariant.id": (v10/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant.name": (v8/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant.readsVfolderConfigFiles": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "modelDeployment.currentRevision.runtimeVariantId": (v13/*: any*/),
        "modelDeployment.id": (v10/*: any*/)
      }
    },
    "name": "DeploymentAddRevisionModalTestQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalTestQuery(\n  $id: UUID!\n) {\n  deployment(id: $id) {\n    ...DeploymentAddRevisionModal_deployment\n    id\n  }\n  modelDeployment(id: $id) {\n    currentRevision {\n      ...DeploymentAddRevisionModal_revisionSource\n      id\n    }\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinitionOverride\n  image {\n    id\n    name\n    architecture\n  }\n}\n"
  }
};
})();

(node as any).hash = "108036b02f35151e30394a3454305749";

export default node;
