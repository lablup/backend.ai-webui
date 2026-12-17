/**
 * @generated SignedSource<<51f071cb84e6259567fc7401338b733a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourcePresetSettingModalSharedTestQuery$variables = Record<PropertyKey, never>;
export type ResourcePresetSettingModalSharedTestQuery$data = {
  readonly adminResourcePresets: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ResourcePresetSettingModalFragment">;
    }>;
  };
};
export type ResourcePresetSettingModalSharedTestQuery = {
  response: ResourcePresetSettingModalSharedTestQuery$data;
  variables: ResourcePresetSettingModalSharedTestQuery$variables;
};

const node: ConcreteRequest = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourcePresetSettingModalSharedTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePresetPage",
        "kind": "LinkedField",
        "name": "adminResourcePresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ResourcePresetSettingModalFragment"
              }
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
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ResourcePresetSettingModalSharedTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePresetPage",
        "kind": "LinkedField",
        "name": "adminResourcePresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePreset",
            "kind": "LinkedField",
            "name": "items",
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
                "name": "entityId",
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
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "978e51f791248058629ae257a931d3da",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalSharedTestQuery",
    "operationKind": "query",
    "text": "query ResourcePresetSettingModalSharedTestQuery {\n  adminResourcePresets {\n    items {\n      ...ResourcePresetSettingModalFragment\n      id\n    }\n  }\n}\n\nfragment ResourcePresetSettingModalFragment on ResourcePreset {\n  id\n  entityId\n  name\n  resourceSlots {\n    slotName\n    quantity\n  }\n  sharedMemory\n  resourceGroupId\n}\n"
  }
};

(node as any).hash = "23712dd90303c68f4a36bdfc421c028f";

export default node;
