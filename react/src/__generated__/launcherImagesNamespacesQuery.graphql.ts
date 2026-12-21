/**
 * @generated SignedSource<<233007d3411e13f8a2279632c6b1ce94>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type launcherImagesNamespacesQuery$variables = {
  limit: number;
  offset: number;
  projectIds?: ReadonlyArray<string> | null | undefined;
};
export type launcherImagesNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type launcherImagesNamespacesQuery = {
  response: launcherImagesNamespacesQuery$data;
  variables: launcherImagesNamespacesQuery$variables;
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
  "name": "offset"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v3 = [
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
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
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
    "name": "launcherImagesNamespacesQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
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
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "launcherImagesNamespacesQuery",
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
  },
  "params": {
    "cacheID": "19a010e57d0188bd304d50b8dc2c8c14",
    "id": null,
    "metadata": {},
    "name": "launcherImagesNamespacesQuery",
    "operationKind": "query",
    "text": "query launcherImagesNamespacesQuery(\n  $projectIds: [UUID!]\n  $offset: Int!\n  $limit: Int!\n) {\n  scopedContainerRegistryNamespaces(orderBy: [{namespace: ASC}], scope: {projectIds: $projectIds}, filter: {isGlobal: false}, offset: $offset, limit: $limit) {\n    totalCount\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8ed59b6d6a1e9328dbddba49f67aeb13";

export default node;
