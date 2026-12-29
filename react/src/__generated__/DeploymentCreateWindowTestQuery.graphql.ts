/**
 * @generated SignedSource<<10f27ae52770e2e6a94e8cd6e5f86b28>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentCreateWindowTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentCreateWindowTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_deployment">;
  } | null | undefined;
  readonly modelDeployment: {
    readonly currentRevision: {
      readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_revisionSource">;
    } | null | undefined;
  } | null | undefined;
};
export type DeploymentCreateWindowTestQuery = {
  response: DeploymentCreateWindowTestQuery$data;
  variables: DeploymentCreateWindowTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-0000-0000-000000000001"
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
  "nullable": false,
  "plural": false,
  "type": "JSON"
},
v11 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v12 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentCreateWindowTestQuery",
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
            "name": "DeploymentAddRevisionModal_deployment"
          }
        ],
        "storageKey": "deployment(id:\"00000000-0000-0000-0000-000000000001\")"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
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
        "storageKey": "modelDeployment(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentCreateWindowTestQuery",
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
          }
        ],
        "storageKey": "deployment(id:\"00000000-0000-0000-0000-000000000001\")"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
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
                  (v1/*: any*/),
                  (v3/*: any*/),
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
              (v1/*: any*/)
            ],
            "storageKey": null
          },
          (v1/*: any*/)
        ],
        "storageKey": "modelDeployment(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "949d4027c09d849e0be7fc00c26e0ecf",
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
        "deployment.entityId": (v8/*: any*/),
        "deployment.id": (v9/*: any*/),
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
        "modelDeployment.currentRevision.environ": (v10/*: any*/),
        "modelDeployment.currentRevision.id": (v9/*: any*/),
        "modelDeployment.currentRevision.image": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Image"
        },
        "modelDeployment.currentRevision.image.architecture": (v7/*: any*/),
        "modelDeployment.currentRevision.image.id": (v9/*: any*/),
        "modelDeployment.currentRevision.image.name": (v7/*: any*/),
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
        "modelDeployment.currentRevision.modelMountConfig.definitionPath": (v11/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.mountDestination": (v7/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.subpath": (v11/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "modelDeployment.currentRevision.modelMountConfig.vfolder.entityId": (v8/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder.id": (v9/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolder.name": (v7/*: any*/),
        "modelDeployment.currentRevision.modelMountConfig.vfolderId": (v12/*: any*/),
        "modelDeployment.currentRevision.mounts": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionMount"
        },
        "modelDeployment.currentRevision.mounts.mountDestination": (v11/*: any*/),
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
        "modelDeployment.currentRevision.mounts.subpath": (v11/*: any*/),
        "modelDeployment.currentRevision.mounts.vfolderId": (v12/*: any*/),
        "modelDeployment.currentRevision.presetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPresetValue"
        },
        "modelDeployment.currentRevision.presetValues.runtimeVariantPresetId": (v12/*: any*/),
        "modelDeployment.currentRevision.presetValues.value": (v7/*: any*/),
        "modelDeployment.currentRevision.resourceOpts": (v10/*: any*/),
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
        "modelDeployment.currentRevision.resourceSlots.slotName": (v7/*: any*/),
        "modelDeployment.currentRevision.revisionPresetId": (v12/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "modelDeployment.currentRevision.runtimeVariant.id": (v9/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant.name": (v7/*: any*/),
        "modelDeployment.currentRevision.runtimeVariant.readsVfolderConfigFiles": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "modelDeployment.currentRevision.runtimeVariantId": (v12/*: any*/),
        "modelDeployment.id": (v9/*: any*/)
      }
    },
    "name": "DeploymentCreateWindowTestQuery",
    "operationKind": "query",
    "text": "query DeploymentCreateWindowTestQuery {\n  deployment(id: \"00000000-0000-0000-0000-000000000001\") {\n    ...DeploymentAddRevisionModal_deployment\n    id\n  }\n  modelDeployment(id: \"00000000-0000-0000-0000-000000000001\") {\n    currentRevision {\n      ...DeploymentAddRevisionModal_revisionSource\n      id\n    }\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on ModelRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinitionOverride\n  image {\n    id\n    name\n    architecture\n  }\n}\n"
  }
};
})();

(node as any).hash = "633a3f4e936995d920e176f6af4eccaa";

export default node;
