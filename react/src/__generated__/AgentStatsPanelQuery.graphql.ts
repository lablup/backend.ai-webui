/**
 * @generated SignedSource<<a0c330bf7e5d342ca27e7d3a0b2d6270>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type AgentStatsPanelQuery$variables = {
  limit: number;
};
export type AgentStatsPanelQuery$data = {
  readonly alive: Result<{
    readonly items: ReadonlyArray<{
      readonly resources: ReadonlyArray<{
        readonly capacity: string;
        readonly slotName: string;
        readonly used: string;
      }>;
      readonly schedulable: boolean;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type AgentStatsPanelQuery = {
  response: AgentStatsPanelQuery$data;
  variables: AgentStatsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "status": {
        "equals": "ALIVE"
      }
    }
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulable",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "capacity",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "used",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentStatsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "alive",
          "args": (v1/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": [
            (v2/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Agent",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v3/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "AgentResource",
                  "kind": "LinkedField",
                  "name": "resources",
                  "plural": true,
                  "selections": [
                    (v4/*: any*/),
                    (v5/*: any*/),
                    (v6/*: any*/)
                  ],
                  "storageKey": null
                }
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AgentStatsPanelQuery",
    "selections": [
      {
        "alias": "alive",
        "args": (v1/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentResource",
                "kind": "LinkedField",
                "name": "resources",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/)
                ],
                "storageKey": null
              },
              (v7/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "adc6bdce9fdcd81372e44ecf55251b6f",
    "id": null,
    "metadata": {},
    "name": "AgentStatsPanelQuery",
    "operationKind": "query",
    "text": "query AgentStatsPanelQuery(\n  $limit: Int!\n) {\n  alive: adminAgents(filter: {status: {equals: ALIVE}}, limit: $limit) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0eddfbcbcc02470abac0e9659afbe5b5";

export default node;
