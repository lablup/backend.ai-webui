/**
 * @generated SignedSource<<cf050f07fbdb516cab793437c50e2546>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type AgentStatsPanelQuery$variables = Record<PropertyKey, never>;
export type AgentStatsPanelQuery$data = {
  readonly page0: Result<{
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
  readonly page1: Result<{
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
  readonly page2: Result<{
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
  readonly page3: Result<{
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
  readonly page4: Result<{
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
var v0 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "status": {
      "equals": "ALIVE"
    }
  }
},
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v2 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v3 = [
  (v0/*: any*/),
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  },
  (v2/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulable",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "capacity",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "used",
  "storageKey": null
},
v9 = [
  (v4/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Agent",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "AgentResource",
        "kind": "LinkedField",
        "name": "resources",
        "plural": true,
        "selections": [
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v10 = [
  (v0/*: any*/),
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 100
  },
  (v2/*: any*/)
],
v11 = [
  (v0/*: any*/),
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 200
  },
  (v2/*: any*/)
],
v12 = [
  (v0/*: any*/),
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 300
  },
  (v2/*: any*/)
],
v13 = [
  (v0/*: any*/),
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 400
  },
  (v2/*: any*/)
],
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v15 = [
  (v4/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Agent",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "AgentResource",
        "kind": "LinkedField",
        "name": "resources",
        "plural": true,
        "selections": [
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v14/*: any*/)
        ],
        "storageKey": null
      },
      (v14/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentStatsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "page0",
          "args": (v3/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": (v9/*: any*/),
          "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:0,orderBy:[{\"name\":\"ASC\"}])"
        },
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "page1",
          "args": (v10/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": (v9/*: any*/),
          "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:100,orderBy:[{\"name\":\"ASC\"}])"
        },
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "page2",
          "args": (v11/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": (v9/*: any*/),
          "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:200,orderBy:[{\"name\":\"ASC\"}])"
        },
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "page3",
          "args": (v12/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": (v9/*: any*/),
          "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:300,orderBy:[{\"name\":\"ASC\"}])"
        },
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "page4",
          "args": (v13/*: any*/),
          "concreteType": "AgentPage",
          "kind": "LinkedField",
          "name": "adminAgents",
          "plural": false,
          "selections": (v9/*: any*/),
          "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:400,orderBy:[{\"name\":\"ASC\"}])"
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AgentStatsPanelQuery",
    "selections": [
      {
        "alias": "page0",
        "args": (v3/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:0,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": "page1",
        "args": (v10/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:100,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": "page2",
        "args": (v11/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:200,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": "page3",
        "args": (v12/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:300,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": "page4",
        "args": (v13/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "adminAgents",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": "adminAgents(filter:{\"status\":{\"equals\":\"ALIVE\"}},limit:100,offset:400,orderBy:[{\"name\":\"ASC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "0f780f1b8340c3b25c6e77c0313c497a",
    "id": null,
    "metadata": {},
    "name": "AgentStatsPanelQuery",
    "operationKind": "query",
    "text": "query AgentStatsPanelQuery {\n  page0: adminAgents(filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 0) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page1: adminAgents(filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 100) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page2: adminAgents(filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 200) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page3: adminAgents(filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 300) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page4: adminAgents(filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 400) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "940de0566d2ea345cef00f58f3be0047";

export default node;
