/**
 * @generated SignedSource<<caeda9e7cce3d1b469fd5388e50aeaab>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPAgentListToolsTestQuery$variables = Record<PropertyKey, never>;
export type WebMCPAgentListToolsTestQuery$data = {
  readonly adminAgents: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"WebMCPAgentListToolsFragment">;
    }>;
  };
};
export type WebMCPAgentListToolsTestQuery = {
  response: WebMCPAgentListToolsTestQuery$data;
  variables: WebMCPAgentListToolsTestQuery$variables;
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
v3 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v7 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Decimal"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "WebMCPAgentListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "WebMCPAgentListToolsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminAgents(limit:10)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "WebMCPAgentListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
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
                "name": "addr",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "region",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "architecture",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "version",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "firstContactAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentResource",
                "kind": "LinkedField",
                "name": "resources",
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
                    "name": "capacity",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "used",
                    "storageKey": null
                  },
                  (v2/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "resourceGroupId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  (v2/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "status",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "schedulable",
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminAgents(limit:10)"
      }
    ]
  },
  "params": {
    "cacheID": "58e08033e5d392b2ee357119d9cafdf0",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminAgents": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "AgentPage"
        },
        "adminAgents.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Agent"
        },
        "adminAgents.items.addr": (v3/*: any*/),
        "adminAgents.items.architecture": (v4/*: any*/),
        "adminAgents.items.entityId": (v5/*: any*/),
        "adminAgents.items.firstContactAt": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DateTime"
        },
        "adminAgents.items.id": (v6/*: any*/),
        "adminAgents.items.name": (v4/*: any*/),
        "adminAgents.items.region": (v3/*: any*/),
        "adminAgents.items.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "adminAgents.items.resourceGroup.id": (v6/*: any*/),
        "adminAgents.items.resourceGroup.name": (v4/*: any*/),
        "adminAgents.items.resourceGroupId": (v5/*: any*/),
        "adminAgents.items.resources": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "AgentResource"
        },
        "adminAgents.items.resources.capacity": (v7/*: any*/),
        "adminAgents.items.resources.id": (v6/*: any*/),
        "adminAgents.items.resources.slotName": (v4/*: any*/),
        "adminAgents.items.resources.used": (v7/*: any*/),
        "adminAgents.items.schedulable": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "adminAgents.items.status": {
          "enumValues": [
            "ALIVE",
            "LOST",
            "RESTARTING",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "AgentStatus"
        },
        "adminAgents.items.version": (v4/*: any*/)
      }
    },
    "name": "WebMCPAgentListToolsTestQuery",
    "operationKind": "query",
    "text": "query WebMCPAgentListToolsTestQuery {\n  adminAgents(limit: 10) {\n    items {\n      ...WebMCPAgentListToolsFragment\n      id\n    }\n  }\n}\n\nfragment WebMCPAgentListToolsFragment on Agent {\n  entityId\n  name\n  addr\n  region\n  architecture\n  version\n  firstContactAt\n  resources {\n    slotName\n    capacity\n    used\n    id\n  }\n  resourceGroupId\n  resourceGroup {\n    name\n    id\n  }\n  status\n  schedulable\n}\n"
  }
};
})();

(node as any).hash = "5177d1cbbd17eb155e787db2f0290635";

export default node;
