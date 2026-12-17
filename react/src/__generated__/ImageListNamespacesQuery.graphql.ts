/**
 * @generated SignedSource<<20ec9710f9160b98d9c8d344dedc29a0>>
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
export type ImageListNamespacesQuery$variables = {
  limit: number;
  scope: ContainerRegistryNamespaceScope;
  skip: boolean;
};
export type ImageListNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
    readonly totalCount: number;
  };
};
export type ImageListNamespacesQuery = {
  response: ImageListNamespacesQuery$data;
  variables: ImageListNamespacesQuery$variables;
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
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skip"
},
v3 = [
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
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ImageListNamespacesQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ContainerRegistryNamespacePage",
            "kind": "LinkedField",
            "name": "scopedContainerRegistryNamespaces",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistryNamespace",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ImageListNamespacesQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ContainerRegistryNamespacePage",
            "kind": "LinkedField",
            "name": "scopedContainerRegistryNamespaces",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistryNamespace",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v5/*: any*/),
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
      }
    ]
  },
  "params": {
    "cacheID": "948f42e4ba3ac76e5d0f46579ea2cd52",
    "id": null,
    "metadata": {},
    "name": "ImageListNamespacesQuery",
    "operationKind": "query",
    "text": "query ImageListNamespacesQuery(\n  $scope: ContainerRegistryNamespaceScope!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  scopedContainerRegistryNamespaces(orderBy: [{namespace: ASC}], scope: $scope, limit: $limit) @skip(if: $skip) {\n    totalCount\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "32f953686b82d60434e188ea4f7e894d";

export default node;
