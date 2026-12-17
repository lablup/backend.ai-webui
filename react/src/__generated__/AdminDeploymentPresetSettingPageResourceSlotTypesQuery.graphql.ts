/**
 * @generated SignedSource<<c1d7e31e79dcd19e7027dd92787ea3d1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceSlotKind = "BYTES" | "COUNT" | "UNIFIED" | "UNIQUE" | "%future added value";
export type AdminDeploymentPresetSettingPageResourceSlotTypesQuery$variables = Record<PropertyKey, never>;
export type AdminDeploymentPresetSettingPageResourceSlotTypesQuery$data = {
  readonly publicResourceSlotTypes: {
    readonly items: ReadonlyArray<{
      readonly displayName: string;
      readonly displayUnit: string;
      readonly id: string;
      readonly numberFormatBinary: boolean;
      readonly numberFormatRoundLength: number;
      readonly slotName: string;
      readonly slotType: ResourceSlotKind;
    }>;
  };
};
export type AdminDeploymentPresetSettingPageResourceSlotTypesQuery = {
  response: AdminDeploymentPresetSettingPageResourceSlotTypesQuery$data;
  variables: AdminDeploymentPresetSettingPageResourceSlotTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "limit",
        "value": 100
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "rank": "ASC"
          }
        ]
      }
    ],
    "concreteType": "ResourceSlotTypePage",
    "kind": "LinkedField",
    "name": "publicResourceSlotTypes",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceSlotType",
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
            "name": "slotName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "slotType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "displayName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "displayUnit",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "numberFormatBinary",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "numberFormatRoundLength",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": "publicResourceSlotTypes(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageResourceSlotTypesQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AdminDeploymentPresetSettingPageResourceSlotTypesQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "23d02f6213d0525797bae34560ac8c55",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageResourceSlotTypesQuery",
    "operationKind": "query",
    "text": "query AdminDeploymentPresetSettingPageResourceSlotTypesQuery {\n  publicResourceSlotTypes(limit: 100, orderBy: [{rank: ASC}]) {\n    items {\n      id\n      slotName\n      slotType\n      displayName\n      displayUnit\n      numberFormatBinary\n      numberFormatRoundLength\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "752f6e28f193c2919e8b67f381a6ebdd";

export default node;
