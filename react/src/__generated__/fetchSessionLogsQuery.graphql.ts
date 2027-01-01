/**
 * @generated SignedSource<<2195dd2f3e083baf24003d63284ef762>>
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
  first?: number | null | undefined;
  kernelIds?: ReadonlyArray<string> | null | undefined;
  order?: SessionLogOrder | null | undefined;
  scope: SessionLogScope;
  since?: string | null | undefined;
};
export type fetchSessionLogsQuery$data = {
  readonly scopedSessionLogConnection: {
    readonly edges: ReadonlyArray<{
      readonly cursor: string | null | undefined;
      readonly node: {
        readonly body: string;
        readonly kernelId: string;
        readonly sessionId: string;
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
  "name": "first"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "kernelIds"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "order"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "since"
},
v6 = [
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
        "name": "scope",
        "variableName": "scope"
      },
      {
        "kind": "Variable",
        "name": "since",
        "variableName": "since"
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
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "fetchSessionLogsQuery",
    "selections": (v6/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v5/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "fetchSessionLogsQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "ed3172f2b7e85ccaccba14b79d76ac95",
    "id": null,
    "metadata": {},
    "name": "fetchSessionLogsQuery",
    "operationKind": "query",
    "text": "query fetchSessionLogsQuery(\n  $scope: SessionLogScope!\n  $since: DateTime\n  $kernelIds: [UUID!]\n  $order: SessionLogOrder\n  $first: Int\n  $after: String\n) {\n  scopedSessionLogConnection(scope: $scope, since: $since, kernelIds: $kernelIds, order: $order, first: $first, after: $after) {\n    edges {\n      cursor\n      node {\n        time\n        sessionId\n        kernelId\n        stream\n        body\n      }\n    }\n    pageInfo {\n      hasNextPage\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "cac16b9653cb5a36fd40552accbebfaf";

export default node;
