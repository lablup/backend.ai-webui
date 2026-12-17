/**
 * @generated SignedSource<<9b4a7951b46b2ad07ba15d4cec726df5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceModalServersQuery$variables = {
  limit: number;
};
export type ContainerRegistryNamespaceModalServersQuery$data = {
  readonly adminContainerRegistries: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly registryName: string;
    }>;
  };
};
export type ContainerRegistryNamespaceModalServersQuery = {
  response: ContainerRegistryNamespaceModalServersQuery$data;
  variables: ContainerRegistryNamespaceModalServersQuery$variables;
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
    "name": "ContainerRegistryNamespaceModalServersQuery",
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
    "name": "ContainerRegistryNamespaceModalServersQuery",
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
    "cacheID": "fe41b4508c916f66c7c6a5e4e072a40d",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryNamespaceModalServersQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryNamespaceModalServersQuery(\n  $limit: Int!\n) {\n  adminContainerRegistries(orderBy: [{registryName: ASC}], limit: $limit) {\n    items {\n      entityId\n      registryName\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0a2714c1021a1871d2228177d647b012";

export default node;
