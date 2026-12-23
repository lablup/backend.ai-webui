/**
 * @generated SignedSource<<694ab95d0109830fe6c1d923dbe22106>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GeneralDeploymentModalPresetsQuery$variables = {
  projectId: string;
  resourceGroupId: string;
};
export type GeneralDeploymentModalPresetsQuery$data = {
  readonly resourcePresetAvailabilities: {
    readonly presets: ReadonlyArray<{
      readonly presetId: string;
      readonly resourceSlots: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly sharedMemory: number | null | undefined;
    }>;
  };
};
export type GeneralDeploymentModalPresetsQuery = {
  response: GeneralDeploymentModalPresetsQuery$data;
  variables: GeneralDeploymentModalPresetsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "resourceGroupId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "projectId",
            "variableName": "projectId"
          },
          {
            "kind": "Variable",
            "name": "resourceGroupId",
            "variableName": "resourceGroupId"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "ResourcePresetAvailabilitiesPayload",
    "kind": "LinkedField",
    "name": "resourcePresetAvailabilities",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePresetAvailability",
        "kind": "LinkedField",
        "name": "presets",
        "plural": true,
        "selections": [
          {
            "alias": "presetId",
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "sharedMemory",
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "GeneralDeploymentModalPresetsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "GeneralDeploymentModalPresetsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c57515f9b1db4fb182a40d178baf2be4",
    "id": null,
    "metadata": {},
    "name": "GeneralDeploymentModalPresetsQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalPresetsQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n) {\n  resourcePresetAvailabilities(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) {\n    presets {\n      presetId: id\n      sharedMemory\n      resourceSlots {\n        slotName\n        quantity\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f9843c1708580bb3c642964f6258bb28";

export default node;
