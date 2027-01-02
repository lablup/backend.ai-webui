/**
 * @generated SignedSource<<f628cc982b4a6c897e8dcbb19d75448a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionLogOrder = "NEWEST_FIRST" | "OLDEST_FIRST" | "%future added value";
export type SessionLogStream = "STDERR" | "STDOUT" | "%future added value";
export type SessionLogScope = {
  deploymentId?: string | null | undefined;
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  sessionId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type fetchSessionLogsQuery$variables = {
  after?: string | null | undefined;
  contains?: string | null | undefined;
  first?: number | null | undefined;
  kernelIds?: ReadonlyArray<string> | null | undefined;
  order?: SessionLogOrder | null | undefined;
  replicaIds?: ReadonlyArray<string> | null | undefined;
  scope: SessionLogScope;
  since?: string | null | undefined;
  stream?: SessionLogStream | null | undefined;
  until?: string | null | undefined;
};
export type fetchSessionLogsQuery$data = {
  readonly scopedSessionLogConnection: {
    readonly edges: ReadonlyArray<{
      readonly cursor: string | null | undefined;
      readonly node: {
        readonly body: string;
        readonly kernelId: string | null | undefined;
        readonly replicaId: string | null | undefined;
        readonly sessionId: string | null | undefined;
        readonly stream: SessionLogStream | null | undefined;
        readonly time: string | null | undefined;
      };
    }>;
    readonly pageInfo: {
      readonly hasNextPage: boolean;
    };
  };
};
export type fetchSessionLogsQuery = {
  response: fetchSessionLogsQuery$data;
  variables: fetchSessionLogsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "after"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "contains"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "first"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "kernelIds"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "order"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "replicaIds"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "since"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "stream"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "until"
},
v10 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "after",
        "variableName": "after"
      },
      {
        "kind": "Variable",
        "name": "contains",
        "variableName": "contains"
      },
      {
        "kind": "Variable",
        "name": "first",
        "variableName": "first"
      },
      {
        "kind": "Variable",
        "name": "kernelIds",
        "variableName": "kernelIds"
      },
      {
        "kind": "Variable",
        "name": "order",
        "variableName": "order"
      },
      {
        "kind": "Variable",
        "name": "replicaIds",
        "variableName": "replicaIds"
      },
      {
        "kind": "Variable",
        "name": "scope",
        "variableName": "scope"
      },
      {
        "kind": "Variable",
        "name": "since",
        "variableName": "since"
      },
      {
        "kind": "Variable",
        "name": "stream",
        "variableName": "stream"
      },
      {
        "kind": "Variable",
        "name": "until",
        "variableName": "until"
      }
    ],
    "concreteType": "SessionLogConnection",
    "kind": "LinkedField",
    "name": "scopedSessionLogConnection",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "SessionLogEdge",
        "kind": "LinkedField",
        "name": "edges",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "cursor",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionLog",
            "kind": "LinkedField",
            "name": "node",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "time",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sessionId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "kernelId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "replicaId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "stream",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "body",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PageInfo",
        "kind": "LinkedField",
        "name": "pageInfo",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "hasNextPage",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "fetchSessionLogsQuery",
    "selections": (v10/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v6/*: any*/),
      (v7/*: any*/),
      (v9/*: any*/),
      (v8/*: any*/),
      (v1/*: any*/),
      (v3/*: any*/),
      (v5/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "fetchSessionLogsQuery",
    "selections": (v10/*: any*/)
  },
  "params": {
    "cacheID": "95bba4ab71669f83eedef3a3a7e2c7ea",
    "id": null,
    "metadata": {},
    "name": "fetchSessionLogsQuery",
    "operationKind": "query",
    "text": "query fetchSessionLogsQuery(\n  $scope: SessionLogScope!\n  $since: DateTime\n  $until: DateTime\n  $stream: SessionLogStream\n  $contains: String\n  $kernelIds: [UUID!]\n  $replicaIds: [UUID!]\n  $order: SessionLogOrder\n  $first: Int\n  $after: String\n) {\n  scopedSessionLogConnection(scope: $scope, since: $since, until: $until, stream: $stream, contains: $contains, kernelIds: $kernelIds, replicaIds: $replicaIds, order: $order, first: $first, after: $after) {\n    edges {\n      cursor\n      node {\n        time\n        sessionId\n        kernelId\n        replicaId\n        stream\n        body\n      }\n    }\n    pageInfo {\n      hasNextPage\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "581916ce79fa818e0fe74f04b301d0db";

export default node;
