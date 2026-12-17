/**
 * @generated SignedSource<<0765570eceb393677cc06e321bd6d919>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
};
export type BAIScopedImageSelectNamespacesQuery$variables = {
  limit: number;
  scope: ContainerRegistryNamespaceScope;
};
export type BAIScopedImageSelectNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
    }>;
  };
};
export type BAIScopedImageSelectNamespacesQuery = {
  response: BAIScopedImageSelectNamespacesQuery$data;
  variables: BAIScopedImageSelectNamespacesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "filter",
        "value": {
          "isGlobal": false
        }
      },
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
            "namespace": "ASC"
          }
        ]
      },
      {
        "kind": "Variable",
        "name": "scope",
        "variableName": "scope"
      }
    ],
    "concreteType": "ContainerRegistryNamespacePage",
    "kind": "LinkedField",
    "name": "scopedContainerRegistryNamespaces",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ContainerRegistryNamespace",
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
            "name": "entityId",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIScopedImageSelectNamespacesQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIScopedImageSelectNamespacesQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "01dd0db6c291e197526dd8119966dcaf",
    "id": null,
    "metadata": {},
    "name": "BAIScopedImageSelectNamespacesQuery",
    "operationKind": "query",
    "text": "query BAIScopedImageSelectNamespacesQuery(\n  $scope: ContainerRegistryNamespaceScope!\n  $limit: Int!\n) {\n  scopedContainerRegistryNamespaces(orderBy: [{namespace: ASC}], scope: $scope, filter: {isGlobal: false}, limit: $limit) {\n    items {\n      id\n      entityId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b0fb1d6d9c21f0817285bf3c8ee9fb99";

export default node;
