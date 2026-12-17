/**
 * @generated SignedSource<<64184a76126af8c5261de51b2279e3c2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionStatusBadgeReasonQuery$variables = {
  id: string;
};
export type SessionStatusBadgeReasonQuery$data = {
  readonly scopedTransitionHistories: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly errorCode: string | null | undefined;
      readonly id: string;
      readonly message: string | null | undefined;
      readonly toState: string;
    }>;
  };
};
export type SessionStatusBadgeReasonQuery = {
  response: SessionStatusBadgeReasonQuery$data;
  variables: SessionStatusBadgeReasonQuery$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "filter",
        "value": {
          "category": {
            "equals": "STATE"
          }
        }
      },
      {
        "kind": "Literal",
        "name": "limit",
        "value": 1
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "id",
            "variableName": "id"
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
    "concreteType": "TransitionHistoryPage",
    "kind": "LinkedField",
    "name": "scopedTransitionHistories",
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
            "name": "id",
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
            "name": "createdAt",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionStatusBadgeReasonQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionStatusBadgeReasonQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b9ea2f2c26e0a44788efcc207d637feb",
    "id": null,
    "metadata": {},
    "name": "SessionStatusBadgeReasonQuery",
    "operationKind": "query",
    "text": "query SessionStatusBadgeReasonQuery(\n  $id: UUID!\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $id}, filter: {category: {equals: STATE}}, limit: 1) {\n    items {\n      id\n      toState\n      errorCode\n      message\n      createdAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "12d431d37142face94d321ac7b3acb80";

export default node;
