/**
 * @generated SignedSource<<3cb33bb9f28ae2b67b250331c67ea53d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TerminateSessionModalTestQuery$variables = Record<PropertyKey, never>;
export type TerminateSessionModalTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"TerminateSessionModalFragment">;
  } | null | undefined;
};
export type TerminateSessionModalTestQuery = {
  response: TerminateSessionModalTestQuery$data;
  variables: TerminateSessionModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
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
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "TerminateSessionModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "TerminateSessionModalFragment"
          }
        ],
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "TerminateSessionModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          (v2/*: any*/),
          (v3/*: any*/),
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
            "name": "desiredState",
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
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "containerId",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Agent",
                    "kind": "LinkedField",
                    "name": "agent",
                    "plural": false,
                    "selections": [
                      (v2/*: any*/),
                      (v3/*: any*/),
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "kernels(limit:100)"
          }
        ],
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "82daf71a27ca415be16ffc376db9a0cd",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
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
        "session.kernels.items.agent": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Agent"
        },
        "session.kernels.items.agent.entityId": (v4/*: any*/),
        "session.kernels.items.agent.id": (v5/*: any*/),
        "session.kernels.items.agent.name": (v6/*: any*/),
        "session.kernels.items.containerId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "session.kernels.items.fieldId": (v4/*: any*/),
        "session.kernels.items.id": (v5/*: any*/),
        "session.name": (v6/*: any*/),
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
    "name": "TerminateSessionModalTestQuery",
    "operationKind": "query",
    "text": "query TerminateSessionModalTestQuery {\n  session(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...TerminateSessionModalFragment\n    id\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8daeb009c9760dae18ea6cb3d1998c37";

export default node;
