/**
 * @generated SignedSource<<248a78f9111e1a68839ef0fef19959fe>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPSessionListToolsTestQuery$variables = Record<PropertyKey, never>;
export type WebMCPSessionListToolsTestQuery$data = {
  readonly mySessions: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"WebMCPSessionListToolsFragment">;
    }>;
  };
};
export type WebMCPSessionListToolsTestQuery = {
  response: WebMCPSessionListToolsTestQuery$data;
  variables: WebMCPSessionListToolsTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = [
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "WebMCPSessionListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "WebMCPSessionListToolsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "mySessions(limit:10)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "WebMCPSessionListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              (v1/*: any*/),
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
                "name": "tier",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "priority",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "result",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sessionType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "terminatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": (v3/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": (v3/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "project",
                "plural": false,
                "selections": (v3/*: any*/),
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
                        "concreteType": "Agent",
                        "kind": "LinkedField",
                        "name": "agent",
                        "plural": false,
                        "selections": (v3/*: any*/),
                        "storageKey": null
                      },
                      (v2/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "kernels(limit:100)"
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  },
                  (v2/*: any*/)
                ],
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "mySessions(limit:10)"
      }
    ]
  },
  "params": {
    "cacheID": "a04d3b805e4c9dadc2c5a984a1871726",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "mySessions": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "SessionPage"
        },
        "mySessions.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Session"
        },
        "mySessions.items.createdAt": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DateTime"
        },
        "mySessions.items.domain": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Domain"
        },
        "mySessions.items.domain.id": (v4/*: any*/),
        "mySessions.items.domain.name": (v5/*: any*/),
        "mySessions.items.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "mySessions.items.id": (v4/*: any*/),
        "mySessions.items.kernels": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "KernelPage"
        },
        "mySessions.items.kernels.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Kernel"
        },
        "mySessions.items.kernels.items.agent": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Agent"
        },
        "mySessions.items.kernels.items.agent.id": (v4/*: any*/),
        "mySessions.items.kernels.items.agent.name": (v5/*: any*/),
        "mySessions.items.kernels.items.id": (v4/*: any*/),
        "mySessions.items.name": (v5/*: any*/),
        "mySessions.items.priority": (v6/*: any*/),
        "mySessions.items.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "mySessions.items.project.id": (v4/*: any*/),
        "mySessions.items.project.name": (v5/*: any*/),
        "mySessions.items.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "mySessions.items.resourceGroup.id": (v4/*: any*/),
        "mySessions.items.resourceGroup.name": (v5/*: any*/),
        "mySessions.items.result": {
          "enumValues": [
            "UNDEFINED",
            "SUCCESS",
            "FAILURE"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionResult"
        },
        "mySessions.items.sessionType": {
          "enumValues": [
            "INTERACTIVE",
            "BATCH",
            "INFERENCE",
            "SYSTEM"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionType"
        },
        "mySessions.items.state": {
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
        "mySessions.items.terminatedAt": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DateTime"
        },
        "mySessions.items.tier": (v6/*: any*/),
        "mySessions.items.user": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "User"
        },
        "mySessions.items.user.email": (v5/*: any*/),
        "mySessions.items.user.id": (v4/*: any*/)
      }
    },
    "name": "WebMCPSessionListToolsTestQuery",
    "operationKind": "query",
    "text": "query WebMCPSessionListToolsTestQuery {\n  mySessions(limit: 10) {\n    items {\n      ...WebMCPSessionListToolsFragment\n      id\n    }\n  }\n}\n\nfragment WebMCPSessionListToolsFragment on Session {\n  entityId\n  name\n  state\n  tier\n  priority\n  result\n  sessionType\n  createdAt\n  terminatedAt\n  resourceGroup {\n    name\n    id\n  }\n  domain {\n    name\n    id\n  }\n  project {\n    name\n    id\n  }\n  kernels(limit: 100) {\n    items {\n      agent {\n        name\n        id\n      }\n      id\n    }\n  }\n  user {\n    email\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "55f7ba228ef4905318ce69c96ad99e22";

export default node;
