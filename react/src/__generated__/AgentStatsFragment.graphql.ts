/**
 * @generated SignedSource<<d97076141856625f8f5d723a69806312>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type AgentStatsFragment$data = {
  readonly agentResources: Result<{
    readonly groups: ReadonlyArray<{
      readonly capacity: {
        readonly sum: string | null | undefined;
      };
      readonly key: {
        readonly slotName: string | null | undefined;
      };
      readonly prereserved: {
        readonly sum: string | null | undefined;
      };
      readonly reserved: {
        readonly sum: string | null | undefined;
      };
      readonly used: {
        readonly sum: string | null | undefined;
      };
    }>;
  }, unknown>;
  readonly aliveAgents: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly schedulableAgents: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly " $fragmentType": "AgentStatsFragment";
};
export type AgentStatsFragment$key = {
  readonly " $data"?: AgentStatsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentStatsFragment">;
};

import AgentStatsRefetchQuery_graphql from './AgentStatsRefetchQuery.graphql';

const node: ReaderFragment = (function(){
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
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [],
      "operation": AgentStatsRefetchQuery_graphql
    }
  },
  "name": "AgentStatsFragment",
  "selections": [
    {
      "kind": "CatchField",
      "field": {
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
      "to": "RESULT"
    },
    {
      "kind": "CatchField",
      "field": {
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
      "to": "RESULT"
    },
    {
      "kind": "CatchField",
      "field": {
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
      },
      "to": "RESULT"
    }
  ],
  "type": "Query",
  "abstractKey": null
};
})();

(node as any).hash = "d580250db314ebd6b6de9716df5f8187";

export default node;
