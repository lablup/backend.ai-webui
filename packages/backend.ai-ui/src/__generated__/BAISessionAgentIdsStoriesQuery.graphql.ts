/**
 * @generated SignedSource<<3f83acb17266eba6d69a71410e1ad71f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAISessionAgentIdsStoriesQuery$variables = Record<PropertyKey, never>;
export type BAISessionAgentIdsStoriesQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"BAISessionAgentIdsFragment">;
  } | null | undefined;
};
export type BAISessionAgentIdsStoriesQuery = {
  response: BAISessionAgentIdsStoriesQuery$data;
  variables: BAISessionAgentIdsStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-0000-0000-000000000000"
  }
],
v1 = {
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
    "name": "BAISessionAgentIdsStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAISessionAgentIdsFragment"
          }
        ],
        "storageKey": "session(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAISessionAgentIdsStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": [
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              }
            ],
            "concreteType": "KernelPage",
            "kind": "LinkedField",
            "name": "kernels",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Kernel",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fieldId",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Agent",
                    "kind": "LinkedField",
                    "name": "agent",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "entityId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "name",
                        "storageKey": null
                      },
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "kernels(limit:100)"
          },
          (v1/*: any*/)
        ],
        "storageKey": "session(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ]
  },
  "params": {
    "cacheID": "8fe27242b0d03dd3be05f2dc2db072d9",
    "id": null,
    "metadata": {},
    "name": "BAISessionAgentIdsStoriesQuery",
    "operationKind": "query",
    "text": "query BAISessionAgentIdsStoriesQuery {\n  session(id: \"00000000-0000-0000-0000-000000000000\") {\n    ...BAISessionAgentIdsFragment\n    id\n  }\n}\n\nfragment BAISessionAgentIdsFragment on Session {\n  kernels(limit: 100) {\n    items {\n      fieldId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "785bc32eab0cd9f1a81baaa3cd59295a";

export default node;
