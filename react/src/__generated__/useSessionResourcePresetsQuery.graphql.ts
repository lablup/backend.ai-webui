/**
 * @generated SignedSource<<48829fd8ac624acfaafc493023eeb944>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useSessionResourcePresetsQuery$variables = {
  projectId: string;
  resourceGroupId: string;
  skip: boolean;
};
export type useSessionResourcePresetsQuery$data = {
  readonly resourcePresetAvailabilities?: {
    readonly presets: ReadonlyArray<{
      readonly available: boolean;
      readonly name: string;
      readonly presetId: string;
      readonly resourceGroupId: string | null | undefined;
      readonly resourceSlots: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly sharedMemory: number | null | undefined;
    }>;
  };
};
export type useSessionResourcePresetsQuery = {
  response: useSessionResourcePresetsQuery$data;
  variables: useSessionResourcePresetsQuery$variables;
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
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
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
                "name": "name",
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
                "name": "sharedMemory",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "resourceGroupId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "available",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useSessionResourcePresetsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useSessionResourcePresetsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "99925415594505a61f3db8b3608eaa13",
    "id": null,
    "metadata": {},
    "name": "useSessionResourcePresetsQuery",
    "operationKind": "query",
    "text": "query useSessionResourcePresetsQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n  $skip: Boolean!\n) {\n  resourcePresetAvailabilities(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) @skip(if: $skip) {\n    presets {\n      presetId: id\n      name\n      resourceSlots {\n        slotName\n        quantity\n      }\n      sharedMemory\n      resourceGroupId\n      available\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c8b35e2d9d7ce5b008ae793b57970b0c";

export default node;
