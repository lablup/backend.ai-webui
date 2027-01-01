/**
 * @generated SignedSource<<bdded6552bf6f14f1da5425215c1a533>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type EduAppLauncherSessionsQuery$variables = Record<PropertyKey, never>;
export type EduAppLauncherSessionsQuery$data = {
  readonly mySessions: {
    readonly items: ReadonlyArray<{
      readonly apps: ReadonlyArray<{
        readonly name: string;
      }>;
      readonly entityId: string;
      readonly mainKernelGroup: {
        readonly imageId: string | null | undefined;
      } | null | undefined;
      readonly state: SessionState;
    }>;
  };
};
export type EduAppLauncherSessionsQuery = {
  response: EduAppLauncherSessionsQuery$data;
  variables: EduAppLauncherSessionsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "sessionType": {
        "in": [
          "INTERACTIVE",
          "BATCH"
        ]
      },
      "state": {
        "notIn": [
          "TERMINATED",
          "CANCELLED",
          "STOPPED"
        ]
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "createdAt": "DESC"
      }
    ]
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "imageId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "concreteType": "SessionApp",
  "kind": "LinkedField",
  "name": "apps",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "EduAppLauncherSessionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "KernelGroup",
                "kind": "LinkedField",
                "name": "mainKernelGroup",
                "plural": false,
                "selections": [
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "mySessions(filter:{\"sessionType\":{\"in\":[\"INTERACTIVE\",\"BATCH\"]},\"state\":{\"notIn\":[\"TERMINATED\",\"CANCELLED\",\"STOPPED\"]}},limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "EduAppLauncherSessionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "mySessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "KernelGroup",
                "kind": "LinkedField",
                "name": "mainKernelGroup",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "mySessions(filter:{\"sessionType\":{\"in\":[\"INTERACTIVE\",\"BATCH\"]},\"state\":{\"notIn\":[\"TERMINATED\",\"CANCELLED\",\"STOPPED\"]}},limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "ba82606386ee3ce863d9a4762fd557ba",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherSessionsQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherSessionsQuery {\n  mySessions(filter: {state: {notIn: [TERMINATED, CANCELLED, STOPPED]}, sessionType: {in: [INTERACTIVE, BATCH]}}, orderBy: [{createdAt: DESC}], limit: 100) {\n    items {\n      entityId\n      state\n      mainKernelGroup {\n        imageId\n        id\n      }\n      apps {\n        name\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8282484cc5a899e4c98fdd4e2c045adc";

export default node;
