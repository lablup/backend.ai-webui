/**
 * @generated SignedSource<<4c52906b9a5d545263278b0f05a8edc5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryListServersQuery$variables = {
  limit: number;
};
export type ContainerRegistryListServersQuery$data = {
  readonly adminContainerRegistries: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly registryName: string;
    }>;
  };
};
export type ContainerRegistryListServersQuery = {
  response: ContainerRegistryListServersQuery$data;
  variables: ContainerRegistryListServersQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "registryName": "ASC"
      }
    ]
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryName",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryListServersQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminContainerRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/)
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListServersQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminContainerRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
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
    "cacheID": "0581b2230e494cf9f8bec7b40a9ee3cf",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListServersQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryListServersQuery(\n  $limit: Int!\n) {\n  adminContainerRegistries(orderBy: [{registryName: ASC}], limit: $limit) {\n    items {\n      entityId\n      registryName\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bb88d986b8543106ab820990ca97321b";

export default node;
