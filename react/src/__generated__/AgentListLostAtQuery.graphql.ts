/**
 * @generated SignedSource<<ca4cc5891336b61ac6656184d3e3c24b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentListLostAtQuery$variables = {
  agentIds: ReadonlyArray<string>;
  skip: boolean;
};
export type AgentListLostAtQuery$data = {
  readonly adminTransitionHistories?: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly targetId: string;
    }>;
  };
};
export type AgentListLostAtQuery = {
  response: AgentListLostAtQuery$data;
  variables: AgentListLostAtQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "agentIds"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "fields": [
              {
                "kind": "Literal",
                "name": "category",
                "value": {
                  "equals": "OBSERVED_STATE"
                }
              },
              {
                "fields": [
                  {
                    "kind": "Variable",
                    "name": "in",
                    "variableName": "agentIds"
                  }
                ],
                "kind": "ObjectValue",
                "name": "targetId"
              },
              {
                "kind": "Literal",
                "name": "targetType",
                "value": {
                  "equals": "agent"
                }
              },
              {
                "kind": "Literal",
                "name": "toState",
                "value": {
                  "iEquals": "lost"
                }
              }
            ],
            "kind": "ObjectValue",
            "name": "filter"
          },
          {
            "kind": "Literal",
            "name": "limit",
            "value": 100
          }
        ],
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "adminTransitionHistories",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "TransitionHistory",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "targetId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentListLostAtQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AgentListLostAtQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4b53c3186ad83d0f8b227bd14cb55790",
    "id": null,
    "metadata": {},
    "name": "AgentListLostAtQuery",
    "operationKind": "query",
    "text": "query AgentListLostAtQuery(\n  $agentIds: [UUID!]!\n  $skip: Boolean!\n) {\n  adminTransitionHistories(filter: {targetType: {equals: \"agent\"}, targetId: {in: $agentIds}, category: {equals: OBSERVED_STATE}, toState: {iEquals: \"lost\"}}, limit: 100) @skip(if: $skip) {\n    items {\n      targetId\n      createdAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2e2d52bb65138560b3035e107cd535dc";

export default node;
