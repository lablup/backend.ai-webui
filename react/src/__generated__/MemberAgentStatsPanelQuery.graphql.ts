/**
 * @generated SignedSource<<675e8c25d30dde4dfdbd9cc4edf380dc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type AgentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  resourceGroupIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type MemberAgentStatsPanelQuery$variables = {
  hasScope: boolean;
  scope: AgentScope;
};
export type MemberAgentStatsPanelQuery$data = {
  readonly page0?: Result<{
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
  readonly page1?: Result<{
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
  readonly page2?: Result<{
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
  readonly page3?: Result<{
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
  readonly page4?: Result<{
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
export type MemberAgentStatsPanelQuery = {
  response: MemberAgentStatsPanelQuery$data;
  variables: MemberAgentStatsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasScope"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "status": {
      "equals": "ALIVE"
    }
  }
},
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v4 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v5 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
},
v6 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  },
  (v4/*: any*/),
  (v5/*: any*/)
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulable",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "capacity",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "used",
  "storageKey": null
},
v12 = [
  (v7/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Agent",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "AgentResource",
        "kind": "LinkedField",
        "name": "resources",
        "plural": true,
        "selections": [
          (v9/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v13 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 100
  },
  (v4/*: any*/),
  (v5/*: any*/)
],
v14 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 200
  },
  (v4/*: any*/),
  (v5/*: any*/)
],
v15 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 300
  },
  (v4/*: any*/),
  (v5/*: any*/)
],
v16 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "kind": "Literal",
    "name": "offset",
    "value": 400
  },
  (v4/*: any*/),
  (v5/*: any*/)
],
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v18 = [
  (v7/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Agent",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "AgentResource",
        "kind": "LinkedField",
        "name": "resources",
        "plural": true,
        "selections": [
          (v9/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/),
          (v17/*: any*/)
        ],
        "storageKey": null
      },
      (v17/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "MemberAgentStatsPanelQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": "page0",
              "args": (v6/*: any*/),
              "concreteType": "AgentPage",
              "kind": "LinkedField",
              "name": "scopedAgents",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "page1",
              "args": (v13/*: any*/),
              "concreteType": "AgentPage",
              "kind": "LinkedField",
              "name": "scopedAgents",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "page2",
              "args": (v14/*: any*/),
              "concreteType": "AgentPage",
              "kind": "LinkedField",
              "name": "scopedAgents",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "page3",
              "args": (v15/*: any*/),
              "concreteType": "AgentPage",
              "kind": "LinkedField",
              "name": "scopedAgents",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "page4",
              "args": (v16/*: any*/),
              "concreteType": "AgentPage",
              "kind": "LinkedField",
              "name": "scopedAgents",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "MemberAgentStatsPanelQuery",
    "selections": [
      {
        "condition": "hasScope",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "page0",
            "args": (v6/*: any*/),
            "concreteType": "AgentPage",
            "kind": "LinkedField",
            "name": "scopedAgents",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          },
          {
            "alias": "page1",
            "args": (v13/*: any*/),
            "concreteType": "AgentPage",
            "kind": "LinkedField",
            "name": "scopedAgents",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          },
          {
            "alias": "page2",
            "args": (v14/*: any*/),
            "concreteType": "AgentPage",
            "kind": "LinkedField",
            "name": "scopedAgents",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          },
          {
            "alias": "page3",
            "args": (v15/*: any*/),
            "concreteType": "AgentPage",
            "kind": "LinkedField",
            "name": "scopedAgents",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          },
          {
            "alias": "page4",
            "args": (v16/*: any*/),
            "concreteType": "AgentPage",
            "kind": "LinkedField",
            "name": "scopedAgents",
            "plural": false,
            "selections": (v18/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "5fa6cedc32b4edce710605179302aaaa",
    "id": null,
    "metadata": {},
    "name": "MemberAgentStatsPanelQuery",
    "operationKind": "query",
    "text": "query MemberAgentStatsPanelQuery(\n  $scope: AgentScope!\n  $hasScope: Boolean!\n) {\n  page0: scopedAgents(scope: $scope, filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 0) @include(if: $hasScope) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page1: scopedAgents(scope: $scope, filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 100) @include(if: $hasScope) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page2: scopedAgents(scope: $scope, filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 200) @include(if: $hasScope) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page3: scopedAgents(scope: $scope, filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 300) @include(if: $hasScope) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n  page4: scopedAgents(scope: $scope, filter: {status: {equals: ALIVE}}, orderBy: [{name: ASC}], limit: 100, offset: 400) @include(if: $hasScope) {\n    totalCount\n    items {\n      schedulable\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5ab06c826eb1f87a8be0efb5c9821b7e";

export default node;
