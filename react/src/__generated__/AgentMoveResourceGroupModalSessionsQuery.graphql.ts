/**
 * @generated SignedSource<<bfeb84fb7e4140b9b1500b6135015d2c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentMoveResourceGroupModalSessionsQuery$variables = {
  id: string;
};
export type AgentMoveResourceGroupModalSessionsQuery$data = {
  readonly agent: {
    readonly sessions: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
      }>;
    };
  } | null | undefined;
};
export type AgentMoveResourceGroupModalSessionsQuery = {
  response: AgentMoveResourceGroupModalSessionsQuery$data;
  variables: AgentMoveResourceGroupModalSessionsQuery$variables;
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
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "notIn": [
            "TERMINATED",
            "CANCELLED"
          ]
        }
      }
    },
    {
      "kind": "Literal",
      "name": "limit",
      "value": 50
    }
  ],
  "concreteType": "SessionPage",
  "kind": "LinkedField",
  "name": "sessions",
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
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "entityId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "sessions(filter:{\"state\":{\"notIn\":[\"TERMINATED\",\"CANCELLED\"]}},limit:50)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentMoveResourceGroupModalSessionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Agent",
        "kind": "LinkedField",
        "name": "agent",
        "plural": false,
        "selections": [
          (v3/*: any*/)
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
    "name": "AgentMoveResourceGroupModalSessionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Agent",
        "kind": "LinkedField",
        "name": "agent",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "b326013c04607642dea75eb448a68e52",
    "id": null,
    "metadata": {},
    "name": "AgentMoveResourceGroupModalSessionsQuery",
    "operationKind": "query",
    "text": "query AgentMoveResourceGroupModalSessionsQuery(\n  $id: UUID!\n) {\n  agent(id: $id) {\n    sessions(filter: {state: {notIn: [TERMINATED, CANCELLED]}}, limit: 50) {\n      items {\n        id\n        entityId\n        name\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "6acaaf9410fc949f8201e25be4602bdf";

export default node;
