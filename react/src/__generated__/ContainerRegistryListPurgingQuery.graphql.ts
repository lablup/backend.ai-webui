/**
 * @generated SignedSource<<2503f1f5c3a53e936cfd3e34f173f77d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryNamespaceDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryNamespaceState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryListPurgingQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type ContainerRegistryListPurgingQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly desiredState?: ContainerRegistryNamespaceDesiredState | null | undefined;
    readonly id?: string;
    readonly registry?: {
      readonly desiredState: ContainerRegistryDesiredState | null | undefined;
      readonly id: string;
      readonly state: ContainerRegistryState;
    } | null | undefined;
    readonly state?: ContainerRegistryNamespaceState;
  } | null | undefined>;
};
export type ContainerRegistryListPurgingQuery = {
  response: ContainerRegistryListPurgingQuery$data;
  variables: ContainerRegistryListPurgingQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "ContainerRegistry",
  "kind": "LinkedField",
  "name": "registry",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v3/*: any*/),
    (v4/*: any*/)
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryListPurgingQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "type": "ContainerRegistryNamespace",
            "abstractKey": null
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListPurgingQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "type": "ContainerRegistryNamespace",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "789774487e008ad1f3a7644a96772fab",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListPurgingQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryListPurgingQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ... on ContainerRegistryNamespace {\n      id\n      state\n      desiredState\n      registry {\n        id\n        state\n        desiredState\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2fccb7d553798671b0798c07657f439c";

export default node;
