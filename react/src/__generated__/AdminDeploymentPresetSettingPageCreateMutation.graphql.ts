/**
 * @generated SignedSource<<8b9080d951934cada99fcabd9ce41efd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type CreateDeploymentRevisionPresetInput = {
  bootstrapScript?: string | null | undefined;
  clusterMode?: ClusterMode | null | undefined;
  clusterSize?: number | null | undefined;
  deploymentDefaults?: PresetDeploymentDefaultsInput | null | undefined;
  description?: string | null | undefined;
  environ?: unknown | null | undefined;
  imageId: string;
  modelDefinition?: unknown | null | undefined;
  name: string;
  presetValues?: ReadonlyArray<RuntimeVariantPresetValueInput> | null | undefined;
  resourceOpts?: unknown | null | undefined;
  resourceSlots?: ReadonlyArray<ResourceSlotQuantityInput> | null | undefined;
  runtimeVariantId: string;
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
export type PresetDeploymentDefaultsInput = {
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
export type AdminDeploymentPresetSettingPageCreateMutation$variables = {
  input: CreateDeploymentRevisionPresetInput;
};
export type AdminDeploymentPresetSettingPageCreateMutation$data = {
  readonly adminCreateDeploymentRevisionPreset: {
    readonly id: string;
    readonly name: string;
    readonly " $fragmentSpreads": FragmentRefs<"AdminDeploymentPresetSettingPageContent_preset">;
  };
};
export type AdminDeploymentPresetSettingPageCreateMutation = {
  response: AdminDeploymentPresetSettingPageCreateMutation$data;
  variables: AdminDeploymentPresetSettingPageCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "adminCreateDeploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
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
    "name": "AdminDeploymentPresetSettingPageCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "adminCreateDeploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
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
            "concreteType": "RuntimeVariant",
            "kind": "LinkedField",
            "name": "runtimeVariant",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v2/*: any*/)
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
    "cacheID": "cd88983179cbbd1105f1aa88b58b7a74",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageCreateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminDeploymentPresetSettingPageCreateMutation(\n  $input: CreateDeploymentRevisionPresetInput!\n) {\n  adminCreateDeploymentRevisionPreset(input: $input) {\n    id\n    name\n    ...AdminDeploymentPresetSettingPageContent_preset\n  }\n}\n\nfragment AdminDeploymentPresetSettingPageContent_preset on DeploymentRevisionPreset {\n  id\n  name\n  description\n  runtimeVariantId\n  runtimeVariant {\n    name\n    id\n  }\n  clusterMode\n  clusterSize\n  imageId\n  startupCommand\n  bootstrapScript\n  environ\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  deploymentDefaults {\n    ingressFrontends {\n      targetPort\n      ingressGatewayGroupId\n    }\n    replicaCount\n    revisionHistoryLimit\n    strategy\n  }\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelDefinition\n}\n"
  }
};
})();

(node as any).hash = "49bb088b50e64c60fbe0bd376d630141";

export default node;
