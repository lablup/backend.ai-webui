/**
 * @generated SignedSource<<789d2c3ac099a04f5b8ccd440cbabbe3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CustomizedImageListNamespacesQuery$variables = {
  limit: number;
  projectIds: ReadonlyArray<string>;
  skip: boolean;
};
export type CustomizedImageListNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type CustomizedImageListNamespacesQuery = {
  response: CustomizedImageListNamespacesQuery$data;
  variables: CustomizedImageListNamespacesQuery$variables;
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
  "name": "projectIds"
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
    "fields": [
      {
        "kind": "Variable",
        "name": "projectIds",
        "variableName": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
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
    "name": "CustomizedImageListNamespacesQuery",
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
    "name": "CustomizedImageListNamespacesQuery",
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
    "cacheID": "1f14076c2d4c7ac164365fdbf430e16a",
    "id": null,
    "metadata": {},
    "name": "CustomizedImageListNamespacesQuery",
    "operationKind": "query",
    "text": "query CustomizedImageListNamespacesQuery(\n  $projectIds: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  scopedContainerRegistryNamespaces(scope: {projectIds: $projectIds}, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "38cd7f6d3c9c9f0caa0eb348e01213da";

export default node;
