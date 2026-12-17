/**
 * @generated SignedSource<<4e8b84528ff5bcbc35e45a7ed3cd4685>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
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
      readonly name: string;
      readonly resourceGroup: {
        readonly name: string;
      } | null | undefined;
      readonly runningKernels: {
        readonly totalCount: number;
      };
      readonly schedulable: boolean;
      readonly status: AgentStatus;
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulable",
  "storageKey": null
},
v10 = {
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
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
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
                (v7/*: any*/),
                (v8/*: any*/),
                (v3/*: any*/),
                (v9/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "ResourceGroup",
                  "kind": "LinkedField",
                  "name": "resourceGroup",
                  "plural": false,
                  "selections": [
                    (v8/*: any*/)
                  ],
                  "storageKey": null
                },
                (v10/*: any*/)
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
              (v7/*: any*/),
              (v8/*: any*/),
              (v3/*: any*/),
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v11/*: any*/)
                ],
                "storageKey": null
              },
              (v10/*: any*/),
              (v11/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a799bfb396bc58473d1ce181d4d1553b",
    "id": null,
    "metadata": {},
    "name": "AgentsPanelQuery",
    "operationKind": "query",
    "text": "query AgentsPanelQuery(\n  $limit: Int!\n  $offset: Int!\n  $groupLimit: Int!\n) {\n  statuses: adminAgentAggregate(groupBy: {status: {}}, limit: $groupLimit) {\n    groups {\n      key {\n        status\n      }\n      count\n    }\n  }\n  agents: adminAgents(limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      entityId\n      name\n      status\n      schedulable\n      resourceGroup {\n        name\n        id\n      }\n      runningKernels: kernels(filter: {state: {equals: RUNNING}}, limit: 1) {\n        totalCount\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b8fda19cbf1ccd8587ef0e5c467b659b";

export default node;
