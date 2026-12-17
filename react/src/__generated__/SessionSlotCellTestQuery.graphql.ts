/**
 * @generated SignedSource<<db0c53750d9bb6ad28846e2c3faa7a1c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionSlotCellTestQuery$variables = {
  id: string;
};
export type SessionSlotCellTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"SessionSlotCellFragment">;
  } | null | undefined;
};
export type SessionSlotCellTestQuery = {
  response: SessionSlotCellTestQuery$data;
  variables: SessionSlotCellTestQuery$variables;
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
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "ResourceSlotQuantity"
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionSlotCellTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SessionSlotCellFragment"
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
    "name": "SessionSlotCellTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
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
            "name": "state",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tag",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionResourceAllocation",
            "kind": "LinkedField",
            "name": "resourceAllocation",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceSlotQuantity",
                "kind": "LinkedField",
                "name": "requested",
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
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "6f8d7b57ea4839658bd2cc6a71783d3c",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
        },
        "session.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "session.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "session.resourceAllocation": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "SessionResourceAllocation"
        },
        "session.resourceAllocation.requested": (v3/*: any*/),
        "session.resourceAllocation.requested.quantity": (v4/*: any*/),
        "session.resourceAllocation.requested.slotName": (v5/*: any*/),
        "session.resourceAllocation.used": (v3/*: any*/),
        "session.resourceAllocation.used.quantity": (v4/*: any*/),
        "session.resourceAllocation.used.slotName": (v5/*: any*/),
        "session.state": {
          "enumValues": [
            "PENDING",
            "RESERVED",
            "PREPARING",
            "CREATING",
            "RUNNING",
            "STOPPING",
            "STOPPED",
            "TERMINATING",
            "TERMINATED",
            "CANCELLED"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionState"
        },
        "session.tag": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "SessionSlotCellTestQuery",
    "operationKind": "query",
    "text": "query SessionSlotCellTestQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    ...SessionSlotCellFragment\n    id\n  }\n}\n\nfragment SessionSlotCellFragment on Session {\n  id\n  entityId\n  state\n  tag\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b8e1e45b7498a70b089cf288bda0df78";

export default node;
