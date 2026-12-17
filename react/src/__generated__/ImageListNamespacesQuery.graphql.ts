/**
 * @generated SignedSource<<331f73c63a5b1909fc56f27fedfe7586>>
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
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v4 = {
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
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistryNamespace",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/)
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
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistryNamespace",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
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
    "cacheID": "ad0d1dcd7538eb1252eede897e6df8eb",
    "id": null,
    "metadata": {},
    "name": "ImageListNamespacesQuery",
    "operationKind": "query",
    "text": "query ImageListNamespacesQuery(\n  $scope: ContainerRegistryNamespaceScope!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  scopedContainerRegistryNamespaces(scope: $scope, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a709eb88e435f81771e639b1675f0c4a";

export default node;
