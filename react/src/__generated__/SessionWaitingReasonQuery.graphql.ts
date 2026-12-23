/**
 * @generated SignedSource<<7612435273d484482516690da803ce5a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type SessionWaitingReasonQuery$variables = {
  id: string;
};
export type SessionWaitingReasonQuery$data = {
  readonly scopedTransitionHistories: Result<{
    readonly items: ReadonlyArray<{
      readonly errorCode: string | null | undefined;
      readonly id: string;
      readonly message: string | null | undefined;
    }>;
  }, unknown>;
};
export type SessionWaitingReasonQuery = {
  response: SessionWaitingReasonQuery$data;
  variables: SessionWaitingReasonQuery$variables;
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionWaitingReasonQuery",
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
    "name": "SessionWaitingReasonQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "19bda6c3095b662471bc2d28ae74e6d5",
    "id": null,
    "metadata": {},
    "name": "SessionWaitingReasonQuery",
    "operationKind": "query",
    "text": "query SessionWaitingReasonQuery(\n  $id: UUID!\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $id}, limit: 1) {\n    items {\n      id\n      message\n      errorCode\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "20dd2ef975ec75091ec5891531cd2009";

export default node;
