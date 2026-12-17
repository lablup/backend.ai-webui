/**
 * @generated SignedSource<<0d39852d1a648fe5b27ced7c5090f4aa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type launcherImagesNamespacesQuery$variables = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  limit: number;
  offset: number;
  projectIds?: ReadonlyArray<string> | null | undefined;
};
export type launcherImagesNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
    readonly totalCount: number;
  };
};
export type launcherImagesNamespacesQuery = {
  response: launcherImagesNamespacesQuery$data;
  variables: launcherImagesNamespacesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainIds"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v4 = [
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
        "name": "domainIds",
        "variableName": "domainIds"
      },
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
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v6 = {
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
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "launcherImagesNamespacesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "scopedContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/)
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "launcherImagesNamespacesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "scopedContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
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
    "cacheID": "7b5c4af07186f4e49bece5f255b9cde8",
    "id": null,
    "metadata": {},
    "name": "launcherImagesNamespacesQuery",
    "operationKind": "query",
    "text": "query launcherImagesNamespacesQuery(\n  $domainIds: [UUID!]\n  $projectIds: [UUID!]\n  $offset: Int!\n  $limit: Int!\n) {\n  scopedContainerRegistryNamespaces(orderBy: [{namespace: ASC}], scope: {domainIds: $domainIds, projectIds: $projectIds}, filter: {isGlobal: false}, offset: $offset, limit: $limit) {\n    totalCount\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "644c81a916a19866c1c29300fc499218";

export default node;
