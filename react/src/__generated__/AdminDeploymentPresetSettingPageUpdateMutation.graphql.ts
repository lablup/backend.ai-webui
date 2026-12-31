/**
 * @generated SignedSource<<8f3d9ac5d90defc06fddd1b1313066d6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type UpdateDeploymentRevisionPresetInput = {
  bootstrapScript?: string | null | undefined;
  clusterMode?: ClusterMode | null | undefined;
  clusterSize?: number | null | undefined;
  deploymentDefaults?: UpdatePresetDeploymentDefaultsInput | null | undefined;
  description?: string | null | undefined;
  environ?: unknown | null | undefined;
  imageId?: string | null | undefined;
  modelDefinition?: unknown | null | undefined;
  name?: string | null | undefined;
  presetValues?: ReadonlyArray<RuntimeVariantPresetValueInput> | null | undefined;
  rank?: number | null | undefined;
  resourceOpts?: unknown | null | undefined;
  resourceSlots?: ReadonlyArray<ResourceSlotQuantityInput> | null | undefined;
  startupCommand?: string | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type RuntimeVariantPresetValueInput = {
  runtimeVariantPresetId: string;
  value: string;
};
export type UpdatePresetDeploymentDefaultsInput = {
  ingressFrontends?: ReadonlyArray<PresetIngressFrontendInput> | null | undefined;
  replicaCount?: number | null | undefined;
  revisionHistoryLimit?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
};
export type PresetIngressFrontendInput = {
  ingressGatewayGroupId: string;
  targetPort?: number | null | undefined;
};
export type AdminDeploymentPresetSettingPageUpdateMutation$variables = {
  id: string;
  input: UpdateDeploymentRevisionPresetInput;
};
export type AdminDeploymentPresetSettingPageUpdateMutation$data = {
  readonly updateDeploymentRevisionPreset: {
    readonly id: string;
    readonly image: {
      readonly architecture: string;
      readonly id: string;
      readonly name: string;
    } | null | undefined;
    readonly name: string;
    readonly runtimeVariant: {
      readonly id: string;
      readonly name: string;
    } | null | undefined;
    readonly updatedAt: string;
    readonly " $fragmentSpreads": FragmentRefs<"AdminDeploymentPresetSettingPageContent_preset">;
  };
};
export type AdminDeploymentPresetSettingPageUpdateMutation = {
  response: AdminDeploymentPresetSettingPageUpdateMutation$data;
  variables: AdminDeploymentPresetSettingPageUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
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
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "updatedAt",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "RuntimeVariant",
  "kind": "LinkedField",
  "name": "runtimeVariant",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v3/*: any*/)
  ],
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "image",
  "plural": false,
  "selections": [
    (v2/*: any*/),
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "updateDeploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "AdminDeploymentPresetSettingPageContent_preset"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentPresetSettingPageUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "updateDeploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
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
            "name": "runtimeVariantId",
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
            "name": "imageId",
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
            "name": "bootstrapScript",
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
            "concreteType": "RuntimeVariantPresetValue",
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
            "kind": "ScalarField",
            "name": "modelDefinition",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "781f7104cec62827452749f541e000d8",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminDeploymentPresetSettingPageUpdateMutation(\n  $id: UUID!\n  $input: UpdateDeploymentRevisionPresetInput!\n) {\n  updateDeploymentRevisionPreset(id: $id, input: $input) {\n    id\n    name\n    updatedAt\n    runtimeVariant {\n      id\n      name\n    }\n    image {\n      id\n      name\n      architecture\n    }\n    ...AdminDeploymentPresetSettingPageContent_preset\n  }\n}\n\nfragment AdminDeploymentPresetSettingPageContent_preset on DeploymentRevisionPreset {\n  id\n  name\n  description\n  runtimeVariantId\n  runtimeVariant {\n    name\n    id\n  }\n  clusterMode\n  clusterSize\n  imageId\n  startupCommand\n  bootstrapScript\n  environ\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  deploymentDefaults {\n    ingressFrontends {\n      targetPort\n      ingressGatewayGroupId\n    }\n    replicaCount\n    revisionHistoryLimit\n    strategy\n  }\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelDefinition\n}\n"
  }
};
})();

(node as any).hash = "1fffbf9cad45c0c8503acad0cc0bc48c";

export default node;
