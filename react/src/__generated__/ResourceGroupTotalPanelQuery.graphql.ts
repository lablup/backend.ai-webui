/**
 * @generated SignedSource<<38b2a3854e1a6909894f39055ddc606a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourceGroupTotalPanelQuery$variables = {
  id: string;
};
export type ResourceGroupTotalPanelQuery$data = {
  readonly resourceGroup: Result<{
    readonly resourceInfo: {
      readonly capacity: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly free: ReadonlyArray<{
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
export type ResourceGroupTotalPanelQuery = {
  response: ResourceGroupTotalPanelQuery$data;
  variables: ResourceGroupTotalPanelQuery$variables;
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
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "free",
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
    "name": "ResourceGroupTotalPanelQuery",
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
    "name": "ResourceGroupTotalPanelQuery",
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
    "cacheID": "c4f5446ca5195ddae0ee86a84bf2c4c0",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupTotalPanelQuery",
    "operationKind": "query",
    "text": "query ResourceGroupTotalPanelQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    resourceInfo {\n      capacity {\n        slotName\n        quantity\n      }\n      used {\n        slotName\n        quantity\n      }\n      free {\n        slotName\n        quantity\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca1dd2c551cb6c37715a3aac4b4ab92c";

export default node;
