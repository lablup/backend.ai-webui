/**
 * @generated SignedSource<<ce9f81ccd30a04f2972c45a8c47264b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentAddRevisionModalSelectedPresetQuery$variables = {
  id: string;
};
export type DeploymentAddRevisionModalSelectedPresetQuery$data = {
  readonly deploymentRevisionPreset: {
    readonly clusterMode: ClusterMode;
    readonly clusterSize: number;
    readonly environ: unknown;
    readonly id: string;
    readonly image: {
      readonly architecture: string;
      readonly id: string;
      readonly name: string;
    } | null | undefined;
    readonly resourceOpts: unknown;
    readonly resourceSlots: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly runtimeVariantId: string;
  } | null | undefined;
};
export type DeploymentAddRevisionModalSelectedPresetQuery = {
  response: DeploymentAddRevisionModalSelectedPresetQuery$data;
  variables: DeploymentAddRevisionModalSelectedPresetQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "DeploymentRevisionPreset",
    "kind": "LinkedField",
    "name": "deploymentRevisionPreset",
    "plural": false,
    "selections": [
      (v1/*: any*/),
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
        "concreteType": "Image",
        "kind": "LinkedField",
        "name": "image",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          },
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
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalSelectedPresetQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalSelectedPresetQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "66bcd1fa64e2d4a2dc3a9e25616ac527",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalSelectedPresetQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalSelectedPresetQuery(\n  $id: UUID!\n) {\n  deploymentRevisionPreset(id: $id) {\n    id\n    runtimeVariantId\n    clusterMode\n    clusterSize\n    environ\n    resourceOpts\n    image {\n      id\n      name\n      architecture\n    }\n    resourceSlots {\n      slotName\n      quantity\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "12d9ef0252da7adfe39840b4da057581";

export default node;
