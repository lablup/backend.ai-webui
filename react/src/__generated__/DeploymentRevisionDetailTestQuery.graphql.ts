/**
 * @generated SignedSource<<d6553c3262e41ce5e02dfc01c09eb455>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionDetailTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentRevisionDetailTestQuery$data = {
  readonly deploymentRevision: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
  } | null | undefined;
};
export type DeploymentRevisionDetailTestQuery = {
  response: DeploymentRevisionDetailTestQuery$data;
  variables: DeploymentRevisionDetailTestQuery$variables;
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
  "name": "name",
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
  "name": "key",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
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
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v12 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v13 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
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
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentRevisionDetailTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentRevision",
        "kind": "LinkedField",
        "name": "deploymentRevision",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentRevisionDetail_revision"
          }
        ],
        "storageKey": "deploymentRevision(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentRevisionDetailTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentRevision",
        "kind": "LinkedField",
        "name": "deploymentRevision",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "revisionNumber",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "createdAt",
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
              (v2/*: any*/),
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Literal",
                    "name": "limit",
                    "value": 100
                  }
                ],
                "concreteType": "RuntimeVariantPresetPage",
                "kind": "LinkedField",
                "name": "presets",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariantPreset",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v3/*: any*/),
                      (v2/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "displayName",
                        "storageKey": null
                      },
                      (v4/*: any*/),
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "presets(limit:100)"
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
              (v4/*: any*/),
              (v5/*: any*/)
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
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "definitionPath",
                "storageKey": null
              },
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "vfolder",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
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
            "concreteType": "DeploymentRevisionMount",
            "kind": "LinkedField",
            "name": "mounts",
            "plural": true,
            "selections": [
              (v6/*: any*/),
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
                  (v4/*: any*/),
                  (v5/*: any*/)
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
          }
        ],
        "storageKey": "deploymentRevision(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "d5d36eadb7d42b48601f1dfee5bf82b3",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deploymentRevision": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DeploymentRevision"
        },
        "deploymentRevision.clusterMode": {
          "enumValues": [
            "SINGLE_NODE",
            "MULTI_NODE"
          ],
          "nullable": false,
          "plural": false,
          "type": "ClusterMode"
        },
        "deploymentRevision.clusterSize": (v9/*: any*/),
        "deploymentRevision.createdAt": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DateTime"
        },
        "deploymentRevision.environ": (v10/*: any*/),
        "deploymentRevision.fieldId": (v11/*: any*/),
        "deploymentRevision.id": (v12/*: any*/),
        "deploymentRevision.image": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Image"
        },
        "deploymentRevision.image.architecture": (v13/*: any*/),
        "deploymentRevision.image.entityId": (v11/*: any*/),
        "deploymentRevision.image.id": (v12/*: any*/),
        "deploymentRevision.image.labels": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageLabel"
        },
        "deploymentRevision.image.labels.key": (v13/*: any*/),
        "deploymentRevision.image.labels.value": (v13/*: any*/),
        "deploymentRevision.image.name": (v13/*: any*/),
        "deploymentRevision.image.tag": (v14/*: any*/),
        "deploymentRevision.modelDefinition": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "JSON"
        },
        "deploymentRevision.modelMountConfig": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ModelMountConfig"
        },
        "deploymentRevision.modelMountConfig.definitionPath": (v14/*: any*/),
        "deploymentRevision.modelMountConfig.mountDestination": (v13/*: any*/),
        "deploymentRevision.modelMountConfig.subpath": (v14/*: any*/),
        "deploymentRevision.modelMountConfig.vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "deploymentRevision.modelMountConfig.vfolder.entityId": (v11/*: any*/),
        "deploymentRevision.modelMountConfig.vfolder.id": (v12/*: any*/),
        "deploymentRevision.modelMountConfig.vfolder.name": (v13/*: any*/),
        "deploymentRevision.modelMountConfig.vfolderId": (v15/*: any*/),
        "deploymentRevision.mounts": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionMount"
        },
        "deploymentRevision.mounts.mountDestination": (v14/*: any*/),
        "deploymentRevision.mounts.mountPermission": {
          "enumValues": [
            "NONE",
            "READ_ONLY",
            "READ_WRITE"
          ],
          "nullable": false,
          "plural": false,
          "type": "VFolderMountPermission"
        },
        "deploymentRevision.mounts.subpath": (v14/*: any*/),
        "deploymentRevision.mounts.vfolderId": (v15/*: any*/),
        "deploymentRevision.presetValues": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPresetValue"
        },
        "deploymentRevision.presetValues.key": (v13/*: any*/),
        "deploymentRevision.presetValues.runtimeVariantPresetId": (v15/*: any*/),
        "deploymentRevision.presetValues.value": (v13/*: any*/),
        "deploymentRevision.resourceOpts": (v10/*: any*/),
        "deploymentRevision.resourceSlots": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ResourceSlotQuantity"
        },
        "deploymentRevision.resourceSlots.quantity": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Decimal"
        },
        "deploymentRevision.resourceSlots.slotName": (v13/*: any*/),
        "deploymentRevision.revisionNumber": (v9/*: any*/),
        "deploymentRevision.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "deploymentRevision.runtimeVariant.id": (v12/*: any*/),
        "deploymentRevision.runtimeVariant.name": (v13/*: any*/),
        "deploymentRevision.runtimeVariant.presets": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "RuntimeVariantPresetPage"
        },
        "deploymentRevision.runtimeVariant.presets.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "RuntimeVariantPreset"
        },
        "deploymentRevision.runtimeVariant.presets.items.displayName": (v14/*: any*/),
        "deploymentRevision.runtimeVariant.presets.items.entityId": (v11/*: any*/),
        "deploymentRevision.runtimeVariant.presets.items.id": (v12/*: any*/),
        "deploymentRevision.runtimeVariant.presets.items.key": (v13/*: any*/),
        "deploymentRevision.runtimeVariant.presets.items.name": (v13/*: any*/),
        "deploymentRevision.runtimeVariantId": (v11/*: any*/)
      }
    },
    "name": "DeploymentRevisionDetailTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRevisionDetailTestQuery {\n  deploymentRevision(id: \"00000000-0000-0000-0000-000000000001\") {\n    ...DeploymentRevisionDetail_revision\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  runtimeVariantId\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n  modelDefinition\n}\n"
  }
};
})();

(node as any).hash = "cc497666f1f1c249ee85b13df4327f56";

export default node;
