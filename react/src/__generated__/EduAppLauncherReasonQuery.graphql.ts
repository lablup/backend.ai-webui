/**
 * @generated SignedSource<<7173c5ad5aed7a266ccde380dc135219>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EduAppLauncherReasonQuery$variables = {
  id: string;
};
export type EduAppLauncherReasonQuery$data = {
  readonly scopedTransitionHistories: {
    readonly items: ReadonlyArray<{
      readonly errorCode: string | null | undefined;
      readonly message: string | null | undefined;
    }>;
  };
};
export type EduAppLauncherReasonQuery = {
  response: EduAppLauncherReasonQuery$data;
  variables: EduAppLauncherReasonQuery$variables;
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
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EduAppLauncherReasonQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EduAppLauncherReasonQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "766b80908fc94a58cbed5b5c48a3982e",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherReasonQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherReasonQuery(\n  $id: UUID!\n) {\n  scopedTransitionHistories(target: {type: \"session\", id: $id}, limit: 1) {\n    items {\n      message\n      errorCode\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "819f365be8f67c8cffd1e5ad387cb1dc";

export default node;
