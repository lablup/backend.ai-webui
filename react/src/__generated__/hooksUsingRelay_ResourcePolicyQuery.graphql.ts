/**
 * @generated SignedSource<<e36f142a9b6ab792fa3e9c9596ba2db6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type hooksUsingRelay_ResourcePolicyQuery$variables = Record<PropertyKey, never>;
export type hooksUsingRelay_ResourcePolicyQuery$data = {
  readonly mySessions: {
    readonly totalCount: number;
  };
  readonly myUser: {
    readonly entityId: string;
    readonly resourcePolicy: {
      readonly entityId: string;
      readonly maxConcurrentSessions: number | null | undefined;
      readonly maxContainersPerSession: number | null | undefined;
      readonly name: string;
    } | null | undefined;
  };
};
export type hooksUsingRelay_ResourcePolicyQuery = {
  response: hooksUsingRelay_ResourcePolicyQuery$data;
  variables: hooksUsingRelay_ResourcePolicyQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxConcurrentSessions",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxContainersPerSession",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "in": [
            "RESERVED",
            "PREPARING",
            "CREATING",
            "RUNNING",
            "STOPPING",
            "TERMINATING"
          ]
        }
      }
    },
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    }
  ],
  "concreteType": "SessionPage",
  "kind": "LinkedField",
  "name": "mySessions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    }
  ],
  "storageKey": "mySessions(filter:{\"state\":{\"in\":[\"RESERVED\",\"PREPARING\",\"CREATING\",\"RUNNING\",\"STOPPING\",\"TERMINATING\"]}},limit:1)"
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
    "name": "hooksUsingRelay_ResourcePolicyQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "resourcePolicy",
            "plural": false,
            "selections": [
              (v0/*: any*/),
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v4/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "hooksUsingRelay_ResourcePolicyQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "resourcePolicy",
            "plural": false,
            "selections": [
              (v0/*: any*/),
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      },
      (v4/*: any*/)
    ]
  },
  "params": {
    "cacheID": "9ef81a412c3921d645c9dbc711b26e89",
    "id": null,
    "metadata": {},
    "name": "hooksUsingRelay_ResourcePolicyQuery",
    "operationKind": "query",
    "text": "query hooksUsingRelay_ResourcePolicyQuery {\n  myUser {\n    entityId\n    resourcePolicy {\n      entityId\n      name\n      maxConcurrentSessions\n      maxContainersPerSession\n      id\n    }\n    id\n  }\n  mySessions(filter: {state: {in: [RESERVED, PREPARING, CREATING, RUNNING, STOPPING, TERMINATING]}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "d9f5e1f27c4e2f1e7702480b27cb8f97";

export default node;
