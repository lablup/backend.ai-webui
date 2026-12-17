/**
 * @generated SignedSource<<a0bc3db1a1e312fc1568561487b3863a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type PendingSessionsPanelReasonQuery$variables = {
  id: string;
};
export type PendingSessionsPanelReasonQuery$data = {
  readonly scopedTransitionHistories: Result<{
    readonly items: ReadonlyArray<{
      readonly errorCode: string | null | undefined;
      readonly message: string | null | undefined;
    }>;
  }, unknown>;
};
export type PendingSessionsPanelReasonQuery = {
  response: PendingSessionsPanelReasonQuery$data;
  variables: PendingSessionsPanelReasonQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = {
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PendingSessionsPanelReasonQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PendingSessionsPanelReasonQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "4635dfc1f3a21cca1f1ef2589627b0e3",
    "id": null,
    "metadata": {},
    "name": "PendingSessionsPanelReasonQuery",
    "operationKind": "query",
    "text": "query PendingSessionsPanelReasonQuery(\n  $id: UUID!\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $id}, filter: {result: {equals: FAILURE}}, limit: 1) {\n    items {\n      message\n      errorCode\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c2c98c7aae0b2db7b9dd3ab877e7a0ed";

export default node;
