/**
 * @generated SignedSource<<ef81e04f295651f20aa7e7f5b067bfbd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type PresetValueFieldsQuery$variables = {
  id: string;
};
export type PresetValueFieldsQuery$data = {
  readonly deploymentRevisionPreset: {
    readonly clusterMode: ClusterMode;
    readonly clusterSize: number;
    readonly environ: unknown;
    readonly id: string;
    readonly image: {
      readonly architecture: string;
      readonly name: string;
    } | null | undefined;
    readonly imageId: string;
    readonly modelDefinition: unknown | null | undefined;
    readonly presetValues: ReadonlyArray<{
      readonly runtimeVariantPresetId: string;
      readonly value: string;
    }>;
    readonly resourceOpts: unknown;
    readonly resourceSlots: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly runtimeVariant: {
      readonly defaultModelDefinition: unknown;
      readonly name: string;
      readonly readsVfolderConfigFiles: boolean;
    } | null | undefined;
    readonly startupCommand: string | null | undefined;
  } | null | undefined;
};
export type PresetValueFieldsQuery = {
  response: PresetValueFieldsQuery$data;
  variables: PresetValueFieldsQuery$variables;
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
  "name": "imageId",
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
  "name": "architecture",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterMode",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "clusterSize",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceOpts",
  "storageKey": null
},
v9 = {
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
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "environ",
  "storageKey": null
},
v11 = {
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
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startupCommand",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "modelDefinition",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "readsVfolderConfigFiles",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "defaultModelDefinition",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PresetValueFieldsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "deploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "image",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          },
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/),
          (v12/*: any*/),
          (v13/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "RuntimeVariant",
            "kind": "LinkedField",
            "name": "runtimeVariant",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/)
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
    "name": "PresetValueFieldsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DeploymentRevisionPreset",
        "kind": "LinkedField",
        "name": "deploymentRevisionPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "image",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/),
          (v12/*: any*/),
          (v13/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "RuntimeVariant",
            "kind": "LinkedField",
            "name": "runtimeVariant",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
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
    "cacheID": "19122e9dd279cfbcd15fa56306f72064",
    "id": null,
    "metadata": {},
    "name": "PresetValueFieldsQuery",
    "operationKind": "query",
    "text": "query PresetValueFieldsQuery(\n  $id: UUID!\n) {\n  deploymentRevisionPreset(id: $id) {\n    id\n    imageId\n    image {\n      name\n      architecture\n      id\n    }\n    clusterMode\n    clusterSize\n    resourceOpts\n    resourceSlots {\n      slotName\n      quantity\n    }\n    environ\n    presetValues {\n      runtimeVariantPresetId\n      value\n    }\n    startupCommand\n    modelDefinition\n    runtimeVariant {\n      name\n      readsVfolderConfigFiles\n      defaultModelDefinition\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e1fc3de46fb08aba74acbb93faa47583";

export default node;
