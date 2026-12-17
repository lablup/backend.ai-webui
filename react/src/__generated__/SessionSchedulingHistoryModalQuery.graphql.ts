/**
 * @generated SignedSource<<0c176f80266ad8e6b12f3d863a7c2b1d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionSchedulingHistoryModalQuery$variables = {
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  sessionId: string;
};
export type SessionSchedulingHistoryModalQuery$data = {
  readonly scopedTransitionHistories: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAISchedulingHistoryNodesFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type SessionSchedulingHistoryModalQuery = {
  response: SessionSchedulingHistoryModalQuery$data;
  variables: SessionSchedulingHistoryModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionId"
},
v3 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "sessionId"
      },
      {
        "kind": "Literal",
        "name": "type",
        "value": "session"
      }
    ],
    "kind": "ObjectValue",
    "name": "target"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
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
    "name": "SessionSchedulingHistoryModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "scopedTransitionHistories",
        "plural": false,
        "selections": [
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "TransitionHistory",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAISchedulingHistoryNodesFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "SessionSchedulingHistoryModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "scopedTransitionHistories",
        "plural": false,
        "selections": [
          (v4/*: any*/),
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
                "name": "id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "category",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "phase",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fromState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "toState",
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
                "name": "errorCode",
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
              },
              {
                "alias": null,
                "args": null,
                "concreteType": null,
                "kind": "LinkedField",
                "name": "actor",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "__typename",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "type",
                    "storageKey": null
                  },
                  {
                    "kind": "InlineFragment",
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "userId",
                        "storageKey": null
                      }
                    ],
                    "type": "TransitionHistoryUserActor",
                    "abstractKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "b61ed1fa5da4e9d45e4429027e14a01b",
    "id": null,
    "metadata": {},
    "name": "SessionSchedulingHistoryModalQuery",
    "operationKind": "query",
    "text": "query SessionSchedulingHistoryModalQuery(\n  $sessionId: UUID!\n  $limit: Int\n  $offset: Int\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $sessionId}, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...BAISchedulingHistoryNodesFragment\n    }\n  }\n}\n\nfragment BAISchedulingHistoryNodesFragment on TransitionHistory {\n  id\n  category\n  phase\n  fromState\n  toState\n  result\n  errorCode\n  message\n  attempts\n  createdAt\n  updatedAt\n  actor {\n    __typename\n    type\n    ... on TransitionHistoryUserActor {\n      userId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8eae8a417626cba9b79f3c4c7cddd966";

export default node;
