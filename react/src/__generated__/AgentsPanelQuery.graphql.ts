/**
 * @generated SignedSource<<9092f669b106918d1411cefec3fa1028>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type AgentStatus = "ALIVE" | "LOST" | "RESTARTING" | "TERMINATED" | "%future added value";
export type AgentsPanelQuery$variables = {
  groupLimit: number;
  limit: number;
  offset: number;
};
export type AgentsPanelQuery$data = {
  readonly agents: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly runningKernels: {
        readonly totalCount: number;
      };
      readonly " $fragmentSpreads": FragmentRefs<"BAIAgentTableFragment">;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly statuses: Result<{
    readonly groups: ReadonlyArray<{
      readonly count: number;
      readonly key: {
        readonly status: AgentStatus | null | undefined;
      };
    }>;
  }, unknown>;
};
export type AgentsPanelQuery = {
  response: AgentsPanelQuery$data;
  variables: AgentsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "groupLimit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v4 = {
  "alias": "statuses",
  "args": [
    {
      "kind": "Literal",
      "name": "groupBy",
      "value": {
        "status": {}
      }
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "groupLimit"
    }
  ],
  "concreteType": "AgentAggregate",
  "kind": "LinkedField",
  "name": "adminAgentAggregate",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "AgentAggregateGroup",
      "kind": "LinkedField",
      "name": "groups",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "AgentGroupKey",
          "kind": "LinkedField",
          "name": "key",
          "plural": false,
          "selections": [
            (v3/*: any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "count",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v5 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": "runningKernels",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "RUNNING"
        }
      }
    },
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    }
  ],
  "concreteType": "KernelPage",
  "kind": "LinkedField",
  "name": "kernels",
  "plural": false,
  "selections": [
    (v6/*: any*/)
  ],
  "storageKey": "kernels(filter:{\"state\":{\"equals\":\"RUNNING\"}},limit:1)"
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v4/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "agents",
          "args": (v5/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": [
            (v6/*: any*/),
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
                  "name": "BAIAgentTableFragment"
                },
                (v7/*: any*/),
                (v8/*: any*/)
              ],
              "storageKey": null
            }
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
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "AgentsPanelQuery",
    "selections": [
      (v4/*: any*/),
      {
        "alias": "agents",
        "args": (v5/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v9/*: any*/),
              (v7/*: any*/),
              (v10/*: any*/),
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
                "name": "firstContactAt",
                "storageKey": null
              },
              (v3/*: any*/),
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
                "name": "schedulable",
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
                  (v10/*: any*/),
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentComputePlugin",
                "kind": "LinkedField",
                "name": "computePlugins",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "pluginName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "value",
                    "storageKey": null
                  }
                ],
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
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              (v8/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "7f2e52e6f8dded343b72c5eaed3aba8d",
    "id": null,
    "metadata": {},
    "name": "AgentsPanelQuery",
    "operationKind": "query",
    "text": "query AgentsPanelQuery(\n  $limit: Int!\n  $offset: Int!\n  $groupLimit: Int!\n) {\n  statuses: adminAgentAggregate(groupBy: {status: {}}, limit: $groupLimit) {\n    groups {\n      key {\n        status\n      }\n      count\n    }\n  }\n  agents: adminAgents(limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...BAIAgentTableFragment\n      entityId\n      runningKernels: kernels(filter: {state: {equals: RUNNING}}, limit: 1) {\n        totalCount\n      }\n      id\n    }\n  }\n}\n\nfragment BAIAgentTableFragment on Agent {\n  id\n  entityId\n  name\n  addr\n  region\n  architecture\n  firstContactAt\n  status\n  version\n  schedulable\n  resourceGroupId\n  resourceGroup {\n    name\n    id\n  }\n  computePlugins {\n    pluginName\n    value\n  }\n  resources {\n    slotName\n    capacity\n    used\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4826b095c783348e9a9b3d26d63828fb";

export default node;
