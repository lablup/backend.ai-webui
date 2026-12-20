/**
 * @generated SignedSource<<17a0b3bcf6ab22c82abc8e135de08256>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SchedulingResult = "EXPIRED" | "FAILURE" | "GIVE_UP" | "NEED_RETRY" | "SKIPPED" | "STALE" | "SUCCESS" | "%future added value";
export type DeploymentReplicaStartupQuery$variables = {
  hasSession: boolean;
  limit: number;
  routeId: string;
  sessionId: string;
};
export type DeploymentReplicaStartupQuery$data = {
  readonly routeScopedSchedulingHistories: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly attempts: number;
        readonly createdAt: string;
        readonly errorCode: string | null | undefined;
        readonly fromStatus: string | null | undefined;
        readonly id: string;
        readonly message: string | null | undefined;
        readonly result: SchedulingResult;
        readonly toStatus: string | null | undefined;
        readonly updatedAt: string;
      };
    }>;
  } | null | undefined;
  readonly sessionScopedSchedulingHistories?: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly attempts: number;
        readonly createdAt: string;
        readonly errorCode: string | null | undefined;
        readonly fromStatus: string | null | undefined;
        readonly id: string;
        readonly message: string | null | undefined;
        readonly result: SchedulingResult;
        readonly toStatus: string | null | undefined;
        readonly updatedAt: string;
      };
    }>;
  } | null | undefined;
};
export type DeploymentReplicaStartupQuery = {
  response: DeploymentReplicaStartupQuery$data;
  variables: DeploymentReplicaStartupQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasSession"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "routeId"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionId"
},
v4 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v5 = {
  "kind": "Literal",
  "name": "offset",
  "value": 0
},
v6 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "direction": "DESC",
      "field": "CREATED_AT"
    }
  ]
},
v7 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "fromStatus",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "toStatus",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "result",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "message",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "errorCode",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "attempts",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "createdAt",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "updatedAt",
    "storageKey": null
  }
],
v8 = [
  {
    "alias": null,
    "args": [
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "routeId",
            "variableName": "routeId"
          }
        ],
        "kind": "ObjectValue",
        "name": "scope"
      }
    ],
    "concreteType": "RouteHistoryConnection",
    "kind": "LinkedField",
    "name": "routeScopedSchedulingHistories",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RouteHistoryEdge",
        "kind": "LinkedField",
        "name": "edges",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "RouteHistory",
            "kind": "LinkedField",
            "name": "node",
            "plural": false,
            "selections": (v7/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  {
    "condition": "hasSession",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": null,
        "args": [
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "sessionId",
                "variableName": "sessionId"
              }
            ],
            "kind": "ObjectValue",
            "name": "scope"
          }
        ],
        "concreteType": "SessionSchedulingHistoryConnection",
        "kind": "LinkedField",
        "name": "sessionScopedSchedulingHistories",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionSchedulingHistoryEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionSchedulingHistory",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": (v7/*: any*/),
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentReplicaStartupQuery",
    "selections": (v8/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v3/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentReplicaStartupQuery",
    "selections": (v8/*: any*/)
  },
  "params": {
    "cacheID": "04dc0a7e4a1c016dd15802cf034a4b2d",
    "id": null,
    "metadata": {},
    "name": "DeploymentReplicaStartupQuery",
    "operationKind": "query",
    "text": "query DeploymentReplicaStartupQuery(\n  $routeId: UUID!\n  $sessionId: UUID!\n  $hasSession: Boolean!\n  $limit: Int!\n) {\n  routeScopedSchedulingHistories(scope: {routeId: $routeId}, orderBy: [{field: CREATED_AT, direction: DESC}], limit: $limit, offset: 0) {\n    edges {\n      node {\n        id\n        fromStatus\n        toStatus\n        result\n        message\n        errorCode\n        attempts\n        createdAt\n        updatedAt\n      }\n    }\n  }\n  sessionScopedSchedulingHistories(scope: {sessionId: $sessionId}, orderBy: [{field: CREATED_AT, direction: DESC}], limit: $limit, offset: 0) @include(if: $hasSession) {\n    edges {\n      node {\n        id\n        fromStatus\n        toStatus\n        result\n        message\n        errorCode\n        attempts\n        createdAt\n        updatedAt\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "4b1b999673a5faebea64301e3f10b2c9";

export default node;
