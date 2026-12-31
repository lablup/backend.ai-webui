/**
 * @generated SignedSource<<f0ccdc6d017a1513d8a7e971797391df>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderDeployModalQuery$variables = {
  projectId: string;
  vfolderId: string;
};
export type VFolderDeployModalQuery$data = {
  readonly publicDeploymentRevisionPresets: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly runtimeVariant: {
        readonly name: string;
      } | null | undefined;
      readonly runtimeVariantId: string;
      readonly " $fragmentSpreads": FragmentRefs<"DeploymentPresetDetailModalFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedResourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly isDefault: boolean;
      readonly name: string;
    }>;
  };
  readonly vfolder: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  } | null | undefined;
};
export type VFolderDeployModalQuery = {
  response: VFolderDeployModalQuery$data;
  variables: VFolderDeployModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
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
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "vfolderId"
    }
  ],
  "concreteType": "VFolder",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v3/*: any*/),
    (v4/*: any*/)
  ],
  "storageKey": null
},
v6 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v7 = [
  (v6/*: any*/),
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
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "runtimeVariantId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v10 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true
    }
  },
  (v6/*: any*/),
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "projectIds.0",
            "variableName": "projectId"
          }
        ],
        "kind": "ListValue",
        "name": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isDefault",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderDeployModalQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v4/*: any*/)
                ],
                "storageKey": null
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "DeploymentPresetDetailModalFragment"
              }
            ],
            "storageKey": null
          },
          (v9/*: any*/)
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v10/*: any*/),
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v11/*: any*/)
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
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "VFolderDeployModalQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v8/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v4/*: any*/),
                  (v2/*: any*/)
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
                  (v2/*: any*/),
                  (v4/*: any*/)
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
          (v9/*: any*/)
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v10/*: any*/),
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v11/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "6ad56e3cacdde143a2a49d765b90715c",
    "id": null,
    "metadata": {},
    "name": "VFolderDeployModalQuery",
    "operationKind": "query",
    "text": "query VFolderDeployModalQuery(\n  $vfolderId: UUID!\n  $projectId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    id\n    entityId\n    name\n  }\n  publicDeploymentRevisionPresets(orderBy: [{rank: ASC}], limit: 100) {\n    items {\n      id\n      entityId\n      name\n      runtimeVariantId\n      runtimeVariant {\n        name\n        id\n      }\n      ...DeploymentPresetDetailModalFragment\n    }\n    totalCount\n  }\n  scopedResourceGroups(scope: {projectIds: [$projectId]}, filter: {isActive: true}, limit: 100) {\n    items {\n      entityId\n      name\n      isDefault\n      id\n    }\n  }\n}\n\nfragment DeploymentPresetDetailModalFragment on DeploymentRevisionPreset {\n  id\n  entityId\n  name\n  description\n  runtimeVariantId\n  runtimeVariant {\n    id\n    name\n  }\n  clusterMode\n  clusterSize\n  image {\n    id\n    name\n  }\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  deploymentDefaults {\n    ingressFrontends {\n      targetPort\n      ingressGatewayGroupId\n    }\n    replicaCount\n    revisionHistoryLimit\n    strategy\n  }\n  modelDefinition\n}\n"
  }
};
})();

(node as any).hash = "f39eb5b009f7531f117ec1e4c13e8553";

export default node;
