/**
 * @generated SignedSource<<2ab455c6a43024f6c2a1f84caf0a45f8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourceGroupCapacityPanelQuery$variables = {
  id: string;
};
export type ResourceGroupCapacityPanelQuery$data = {
  readonly resourceGroup: Result<{
    readonly resourceInfo: {
      readonly capacity: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly used: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
    };
  } | null | undefined, unknown>;
};
export type ResourceGroupCapacityPanelQuery = {
  response: ResourceGroupCapacityPanelQuery$data;
  variables: ResourceGroupCapacityPanelQuery$variables;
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
v2 = [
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
v3 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceInfo",
  "kind": "LinkedField",
  "name": "resourceInfo",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "capacity",
      "plural": true,
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "used",
      "plural": true,
      "selections": (v2/*: any*/),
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
    "name": "ResourceGroupCapacityPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "ResourceGroup",
          "kind": "LinkedField",
          "name": "resourceGroup",
          "plural": false,
          "selections": [
            (v3/*: any*/)
          ],
          "storageKey": null
        },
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
    "name": "ResourceGroupCapacityPanelQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "b78ce89056d368f53bdc136fcf7cb0b8",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupCapacityPanelQuery",
    "operationKind": "query",
    "text": "query ResourceGroupCapacityPanelQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    resourceInfo {\n      capacity {\n        slotName\n        quantity\n      }\n      used {\n        slotName\n        quantity\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c55d783c0df50310a25f32c4e6287be5";

export default node;
