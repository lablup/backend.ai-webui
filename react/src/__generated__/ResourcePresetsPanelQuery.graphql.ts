/**
 * @generated SignedSource<<a9748a63a74ac25a4bdfa378104e0aed>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourcePresetAvailabilitiesInput = {
  projectId: string;
  resourceGroupId: string;
};
export type ResourcePresetsPanelQuery$variables = {
  input: ResourcePresetAvailabilitiesInput;
};
export type ResourcePresetsPanelQuery$data = {
  readonly resourcePresetAvailabilities: Result<{
    readonly presets: ReadonlyArray<{
      readonly available: boolean;
      readonly id: string;
      readonly name: string;
      readonly resourceSlots: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
    }>;
  }, unknown>;
};
export type ResourcePresetsPanelQuery = {
  response: ResourcePresetsPanelQuery$data;
  variables: ResourcePresetsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "input",
      "variableName": "input"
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
          "alias": null,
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
          "kind": "ScalarField",
          "name": "available",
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourcePresetsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetsPanelQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "6ed3753c81641af196dd5771990e622e",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetsPanelQuery",
    "operationKind": "query",
    "text": "query ResourcePresetsPanelQuery(\n  $input: ResourcePresetAvailabilitiesInput!\n) {\n  resourcePresetAvailabilities(input: $input) {\n    presets {\n      id\n      name\n      available\n      resourceSlots {\n        slotName\n        quantity\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ffd0a9caea1342f2cfcbd56458e7c3c4";

export default node;
