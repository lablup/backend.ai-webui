/**
 * @generated SignedSource<<cf89e4c77331cb9ae6864849c11ef6d6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type usePresetDeploymentAccessQuery$variables = {
  presetId: string;
  projectId: string;
  skipPreset: boolean;
  skipVariant: boolean;
  variantId: string;
};
export type usePresetDeploymentAccessQuery$data = {
  readonly deploymentRevisionPreset?: {
    readonly deploymentDefaults: {
      readonly ingressFrontends: ReadonlyArray<{
        readonly ingressGatewayGroupId: string;
        readonly targetPort: number | null | undefined;
      }> | null | undefined;
    };
    readonly modelDefinition: unknown | null | undefined;
    readonly runtimeVariant: {
      readonly defaultModelDefinition: unknown;
      readonly readsVfolderConfigFiles: boolean;
    } | null | undefined;
  } | null | undefined;
  readonly project?: {
    readonly usableIngressGatewayGroups: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly name: string;
        readonly purpose: IngressGatewayGroupPurpose;
      }>;
    };
  } | null | undefined;
  readonly runtimeVariant?: {
    readonly defaultModelDefinition: unknown;
    readonly readsVfolderConfigFiles: boolean;
  } | null | undefined;
};
export type usePresetDeploymentAccessQuery = {
  response: usePresetDeploymentAccessQuery$data;
  variables: usePresetDeploymentAccessQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "presetId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipPreset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipVariant"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "variantId"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "presetId"
  }
],
v6 = {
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
    }
  ],
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelDefinition",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "readsVfolderConfigFiles",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "defaultModelDefinition",
  "storageKey": null
},
v10 = [
  (v8/*: any*/),
  (v9/*: any*/)
],
v11 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v12 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "purpose",
  "storageKey": null
},
v16 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "variantId"
  }
],
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v18 = [
  (v8/*: any*/),
  (v9/*: any*/),
  (v17/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "usePresetDeploymentAccessQuery",
    "selections": [
      {
        "condition": "skipPreset",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v5/*: any*/),
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "deploymentRevisionPreset",
            "plural": false,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": (v10/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v12/*: any*/),
                "concreteType": "IngressGatewayGroupPage",
                "kind": "LinkedField",
                "name": "usableIngressGatewayGroups",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "IngressGatewayGroup",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v13/*: any*/),
                      (v14/*: any*/),
                      (v15/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "usableIngressGatewayGroups(limit:100)"
              }
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipVariant",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v16/*: any*/),
            "concreteType": "RuntimeVariant",
            "kind": "LinkedField",
            "name": "runtimeVariant",
            "plural": false,
            "selections": (v10/*: any*/),
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "usePresetDeploymentAccessQuery",
    "selections": [
      {
        "condition": "skipPreset",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v5/*: any*/),
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "deploymentRevisionPreset",
            "plural": false,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": (v18/*: any*/),
                "storageKey": null
              },
              (v17/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v12/*: any*/),
                "concreteType": "IngressGatewayGroupPage",
                "kind": "LinkedField",
                "name": "usableIngressGatewayGroups",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "IngressGatewayGroup",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v13/*: any*/),
                      (v14/*: any*/),
                      (v15/*: any*/),
                      (v17/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "usableIngressGatewayGroups(limit:100)"
              },
              (v17/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipVariant",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v16/*: any*/),
            "concreteType": "RuntimeVariant",
            "kind": "LinkedField",
            "name": "runtimeVariant",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "c2d0a912f6c5a14debebd6d1313b3ad6",
    "id": null,
    "metadata": {},
    "name": "usePresetDeploymentAccessQuery",
    "operationKind": "query",
    "text": "query usePresetDeploymentAccessQuery(\n  $projectId: UUID!\n  $presetId: UUID!\n  $variantId: UUID!\n  $skipPreset: Boolean!\n  $skipVariant: Boolean!\n) {\n  deploymentRevisionPreset(id: $presetId) @skip(if: $skipPreset) {\n    deploymentDefaults {\n      ingressFrontends {\n        targetPort\n        ingressGatewayGroupId\n      }\n    }\n    modelDefinition\n    runtimeVariant {\n      readsVfolderConfigFiles\n      defaultModelDefinition\n      id\n    }\n    id\n  }\n  project(id: $projectId) @skip(if: $skipPreset) {\n    usableIngressGatewayGroups(limit: 100) {\n      items {\n        entityId\n        name\n        purpose\n        id\n      }\n    }\n    id\n  }\n  runtimeVariant(id: $variantId) @skip(if: $skipVariant) {\n    readsVfolderConfigFiles\n    defaultModelDefinition\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "150b5f352ce18f87c7ad918e6066ae90";

export default node;
