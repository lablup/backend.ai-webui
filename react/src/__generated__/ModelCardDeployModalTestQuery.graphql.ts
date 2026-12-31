/**
 * @generated SignedSource<<8f52a738a012d55c7f2d5be3b4008262>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelCardDeployModalTestQuery$variables = Record<PropertyKey, never>;
export type ModelCardDeployModalTestQuery$data = {
  readonly modelCard: {
    readonly " $fragmentSpreads": FragmentRefs<"ModelCardDeployModalFragment">;
  } | null | undefined;
};
export type ModelCardDeployModalTestQuery = {
  response: ModelCardDeployModalTestQuery$data;
  variables: ModelCardDeployModalTestQuery$variables;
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
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v6 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Int"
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
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ModelCardDeployModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelCard",
        "kind": "LinkedField",
        "name": "modelCard",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ModelCardDeployModalFragment"
          }
        ],
        "storageKey": "modelCard(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ModelCardDeployModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelCard",
        "kind": "LinkedField",
        "name": "modelCard",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "vfolderId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              },
              {
                "kind": "Literal",
                "name": "orderBy",
                "value": [
                  {
                    "rank": "ASC"
                  }
                ]
              }
            ],
            "concreteType": "DeploymentRevisionPresetPage",
            "kind": "LinkedField",
            "name": "availablePresets",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentRevisionPreset",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v1/*: any*/),
                  (v2/*: any*/),
                  (v3/*: any*/),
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
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "description",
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
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v1/*: any*/),
                      (v3/*: any*/)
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
                    "concreteType": "PresetDeploymentDefaults",
                    "kind": "LinkedField",
                    "name": "deploymentDefaults",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "PresetIngressFrontend",
                        "kind": "LinkedField",
                        "name": "ingressFrontends",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "targetPort",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "ingressGatewayGroupId",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "replicaCount",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "revisionHistoryLimit",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "strategy",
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
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "totalCount",
                "storageKey": null
              }
            ],
            "storageKey": "availablePresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
          }
        ],
        "storageKey": "modelCard(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "b214653852a29731b795b9b0f415367f",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "modelCard": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ModelCard"
        },
        "modelCard.availablePresets": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DeploymentRevisionPresetPage"
        },
        "modelCard.availablePresets.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "DeploymentRevisionPreset"
        },
        "modelCard.availablePresets.items.clusterMode": {
          "enumValues": [
            "SINGLE_NODE",
            "MULTI_NODE"
          ],
          "nullable": false,
          "plural": false,
          "type": "ClusterMode"
        },
        "modelCard.availablePresets.items.clusterSize": (v4/*: any*/),
        "modelCard.availablePresets.items.deploymentDefaults": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "PresetDeploymentDefaults"
        },
        "modelCard.availablePresets.items.deploymentDefaults.ingressFrontends": {
          "enumValues": null,
          "nullable": true,
          "plural": true,
          "type": "PresetIngressFrontend"
        },
        "modelCard.availablePresets.items.deploymentDefaults.ingressFrontends.ingressGatewayGroupId": (v5/*: any*/),
        "modelCard.availablePresets.items.deploymentDefaults.ingressFrontends.targetPort": (v6/*: any*/),
        "modelCard.availablePresets.items.deploymentDefaults.replicaCount": (v4/*: any*/),
        "modelCard.availablePresets.items.deploymentDefaults.revisionHistoryLimit": (v6/*: any*/),
        "modelCard.availablePresets.items.deploymentDefaults.strategy": (v7/*: any*/),
        "modelCard.availablePresets.items.description": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "modelCard.availablePresets.items.entityId": (v5/*: any*/),
        "modelCard.availablePresets.items.id": (v8/*: any*/),
        "modelCard.availablePresets.items.image": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Image"
        },
        "modelCard.availablePresets.items.image.id": (v8/*: any*/),
        "modelCard.availablePresets.items.image.name": (v7/*: any*/),
        "modelCard.availablePresets.items.modelDefinition": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "JSON"
        },
        "modelCard.availablePresets.items.name": (v7/*: any*/),
        "modelCard.availablePresets.items.resourceOpts": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "JSON"
        },
        "modelCard.availablePresets.items.resourceSlots": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ResourceSlotQuantity"
        },
        "modelCard.availablePresets.items.resourceSlots.quantity": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Decimal"
        },
        "modelCard.availablePresets.items.resourceSlots.slotName": (v7/*: any*/),
        "modelCard.availablePresets.items.runtimeVariant": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "RuntimeVariant"
        },
        "modelCard.availablePresets.items.runtimeVariant.id": (v8/*: any*/),
        "modelCard.availablePresets.items.runtimeVariant.name": (v7/*: any*/),
        "modelCard.availablePresets.items.runtimeVariantId": (v5/*: any*/),
        "modelCard.availablePresets.totalCount": (v4/*: any*/),
        "modelCard.entityId": (v5/*: any*/),
        "modelCard.id": (v8/*: any*/),
        "modelCard.name": (v7/*: any*/),
        "modelCard.vfolderId": (v5/*: any*/)
      }
    },
    "name": "ModelCardDeployModalTestQuery",
    "operationKind": "query",
    "text": "query ModelCardDeployModalTestQuery {\n  modelCard(id: \"00000000-0000-0000-0000-000000000001\") {\n    ...ModelCardDeployModalFragment\n    id\n  }\n}\n\nfragment DeploymentPresetDetailModalFragment on DeploymentRevisionPreset {\n  id\n  entityId\n  name\n  description\n  runtimeVariantId\n  runtimeVariant {\n    id\n    name\n  }\n  clusterMode\n  clusterSize\n  image {\n    id\n    name\n  }\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  deploymentDefaults {\n    ingressFrontends {\n      targetPort\n      ingressGatewayGroupId\n    }\n    replicaCount\n    revisionHistoryLimit\n    strategy\n  }\n  modelDefinition\n}\n\nfragment ModelCardDeployModalFragment on ModelCard {\n  id\n  entityId\n  name\n  vfolderId\n  availablePresets(orderBy: [{rank: ASC}], limit: 100) {\n    items {\n      id\n      entityId\n      name\n      runtimeVariantId\n      runtimeVariant {\n        name\n        id\n      }\n      ...DeploymentPresetDetailModalFragment\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "21bd98f73f9758a8608b30168602957f";

export default node;
