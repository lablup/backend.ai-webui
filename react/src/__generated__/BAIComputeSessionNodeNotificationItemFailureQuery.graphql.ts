/**
 * @generated SignedSource<<e4022139b23146738bbefaf8f59f5317>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIComputeSessionNodeNotificationItemFailureQuery$variables = {
  id: string;
};
export type BAIComputeSessionNodeNotificationItemFailureQuery$data = {
  readonly scopedTransitionHistories: {
    readonly items: ReadonlyArray<{
      readonly errorCode: string | null | undefined;
      readonly id: string;
      readonly message: string | null | undefined;
    }>;
  };
};
export type BAIComputeSessionNodeNotificationItemFailureQuery = {
  response: BAIComputeSessionNodeNotificationItemFailureQuery$data;
  variables: BAIComputeSessionNodeNotificationItemFailureQuery$variables;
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
          "result": {
            "equals": "FAILURE"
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
            "name": "message",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "errorCode",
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
    "name": "BAIComputeSessionNodeNotificationItemFailureQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIComputeSessionNodeNotificationItemFailureQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "77a8f387564b7e3f54f5ca15c810a1cc",
    "id": null,
    "metadata": {},
    "name": "BAIComputeSessionNodeNotificationItemFailureQuery",
    "operationKind": "query",
    "text": "query BAIComputeSessionNodeNotificationItemFailureQuery(\n  $id: UUID!\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $id}, filter: {result: {equals: FAILURE}}, limit: 1) {\n    items {\n      id\n      message\n      errorCode\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d5078805dfc4ca00882817cd7f1f34cc";

export default node;
