/**
 * @generated SignedSource<<a6007a366b50c71e54ea440643d0d8a8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourcePresetSettingModalTestQuery$variables = Record<PropertyKey, never>;
export type ResourcePresetSettingModalTestQuery$data = {
  readonly adminResourcePresets: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ResourcePresetSettingModalFragment">;
    }>;
  };
};
export type ResourcePresetSettingModalTestQuery = {
  response: ResourcePresetSettingModalTestQuery$data;
  variables: ResourcePresetSettingModalTestQuery$variables;
};

const node: ConcreteRequest = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourcePresetSettingModalTestQuery",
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
    "name": "ResourcePresetSettingModalTestQuery",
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
    "cacheID": "7919ac6173fd7737f89f929c8bb52700",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalTestQuery",
    "operationKind": "query",
    "text": "query ResourcePresetSettingModalTestQuery {\n  adminResourcePresets {\n    items {\n      ...ResourcePresetSettingModalFragment\n      id\n    }\n  }\n}\n\nfragment ResourcePresetSettingModalFragment on ResourcePreset {\n  id\n  entityId\n  name\n  resourceSlots {\n    slotName\n    quantity\n  }\n  sharedMemory\n  resourceGroupId\n}\n"
  }
};

(node as any).hash = "18212d22ee0bf8df80c4ecbf955039f7";

export default node;
