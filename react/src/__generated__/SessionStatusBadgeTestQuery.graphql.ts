/**
 * @generated SignedSource<<2494420ff728c5d2b5f484af5bf1e300>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionStatusBadgeTestQuery$variables = {
  id: string;
};
export type SessionStatusBadgeTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"SessionStatusBadgeFragment">;
  } | null | undefined;
};
export type SessionStatusBadgeTestQuery = {
  response: SessionStatusBadgeTestQuery$data;
  variables: SessionStatusBadgeTestQuery$variables;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionStatusBadgeTestQuery",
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
            "name": "SessionStatusBadgeFragment"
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
    "name": "SessionStatusBadgeTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredState",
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
            "args": [
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              }
            ],
            "concreteType": "KernelPage",
            "kind": "LinkedField",
            "name": "kernels",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Kernel",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fieldId",
                    "storageKey": null
                  },
                  (v3/*: any*/),
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "kernels(limit:100)"
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "359969dd690f0d1b10beb2674c5f34c7",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
        },
        "session.clusterSize": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "session.desiredState": {
          "enumValues": [
            "RUNNING",
            "STOPPED",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionDesiredState"
        },
        "session.entityId": (v4/*: any*/),
        "session.id": (v5/*: any*/),
        "session.kernels": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "KernelPage"
        },
        "session.kernels.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Kernel"
        },
        "session.kernels.items.fieldId": (v4/*: any*/),
        "session.kernels.items.id": (v5/*: any*/),
        "session.kernels.items.state": {
          "enumValues": [
            "PENDING",
            "PREPARING",
            "PREPARED",
            "CREATING",
            "RUNNING",
            "TERMINATING",
            "TERMINATED",
            "CANCELLED"
          ],
          "nullable": false,
          "plural": false,
          "type": "KernelState"
        },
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
        }
      }
    },
    "name": "SessionStatusBadgeTestQuery",
    "operationKind": "query",
    "text": "query SessionStatusBadgeTestQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    ...SessionStatusBadgeFragment\n    id\n  }\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b80435c349d974e24d514fc5efccafe5";

export default node;
