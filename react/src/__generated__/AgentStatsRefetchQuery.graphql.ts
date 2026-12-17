/**
 * @generated SignedSource<<5ee410b8c6a7432c34251fd88979e516>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentStatsRefetchQuery$variables = Record<PropertyKey, never>;
export type AgentStatsRefetchQuery$data = {
  readonly " $fragmentSpreads": FragmentRefs<"AgentStatsFragment">;
};
export type AgentStatsRefetchQuery = {
  response: AgentStatsRefetchQuery$data;
  variables: AgentStatsRefetchQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "equals": "ALIVE"
},
v1 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "status": (v0/*: any*/)
  }
},
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "sum",
    "storageKey": null
  }
],
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v4 = [
  {
    "alias": "count",
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentStatsRefetchQuery",
    "selections": [
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "AgentStatsFragment"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AgentStatsRefetchQuery",
    "selections": [
      {
        "alias": "agentResources",
        "args": [
          (v1/*: any*/),
          {
            "kind": "Literal",
            "name": "groupBy",
            "value": {
              "slotName": {}
            }
          },
          {
            "kind": "Literal",
            "name": "limit",
            "value": 100
          }
        ],
        "concreteType": "AgentResourceAggregate",
        "kind": "LinkedField",
        "name": "adminAgentResourceAggregate",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "AgentResourceAggregateGroup",
            "kind": "LinkedField",
            "name": "groups",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentResourceGroupKey",
                "kind": "LinkedField",
                "name": "key",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "slotName",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AggregateDecimal",
                "kind": "LinkedField",
                "name": "capacity",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AggregateDecimal",
                "kind": "LinkedField",
                "name": "prereserved",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AggregateDecimal",
                "kind": "LinkedField",
                "name": "reserved",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AggregateDecimal",
                "kind": "LinkedField",
                "name": "used",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminAgentResourceAggregate(filter:{\"status\":{\"equals\":\"ALIVE\"}},groupBy:{\"slotName\":{}},limit:100)"
      },
      {
        "alias": "aliveAgents",
        "args": [
          (v1/*: any*/),
          (v3/*: any*/)
        ],
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v4/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:1)"
      },
      {
        "alias": "schedulableAgents",
        "args": [
          {
            "kind": "Literal",
            "name": "filter",
            "value": {
              "schedulable": true,
              "status": (v0/*: any*/)
            }
          },
          (v3/*: any*/)
        ],
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v4/*: any*/),
        "storageKey": "adminAgents(filter:{\"schedulable\":true,\"status\":{\"equals\":\"ALIVE\"}},limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "0efbbfe3652e37e66644e0537e2d0db1",
    "id": null,
    "metadata": {},
    "name": "AgentStatsRefetchQuery",
    "operationKind": "query",
    "text": "query AgentStatsRefetchQuery {\n  ...AgentStatsFragment\n}\n\nfragment AgentStatsFragment on Query {\n  agentResources: adminAgentResourceAggregate(filter: {status: {equals: ALIVE}}, groupBy: {slotName: {}}, limit: 100) {\n    groups {\n      key {\n        slotName\n      }\n      capacity {\n        sum\n      }\n      prereserved {\n        sum\n      }\n      reserved {\n        sum\n      }\n      used {\n        sum\n      }\n    }\n  }\n  aliveAgents: adminAgents(filter: {status: {equals: ALIVE}}, limit: 1) {\n    count: totalCount\n  }\n  schedulableAgents: adminAgents(filter: {status: {equals: ALIVE}, schedulable: true}, limit: 1) {\n    count: totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "c05b188069cc8d93722e03ed7fd846ed";

export default node;
