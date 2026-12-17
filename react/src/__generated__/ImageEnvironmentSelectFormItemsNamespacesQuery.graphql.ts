/**
 * @generated SignedSource<<cd00e27c1572c7e8c51294ea66b6c0a5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ImageEnvironmentSelectFormItemsNamespacesQuery$variables = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  limit: number;
  projectIds?: ReadonlyArray<string> | null | undefined;
};
export type ImageEnvironmentSelectFormItemsNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type ImageEnvironmentSelectFormItemsNamespacesQuery = {
  response: ImageEnvironmentSelectFormItemsNamespacesQuery$data;
  variables: ImageEnvironmentSelectFormItemsNamespacesQuery$variables;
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
    "name": "ImageEnvironmentSelectFormItemsNamespacesQuery",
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
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "ImageEnvironmentSelectFormItemsNamespacesQuery",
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
  },
  "params": {
    "cacheID": "67e5d36e16953a3b1fe5916e2ad89ec9",
    "id": null,
    "metadata": {},
    "name": "ImageEnvironmentSelectFormItemsNamespacesQuery",
    "operationKind": "query",
    "text": "query ImageEnvironmentSelectFormItemsNamespacesQuery(\n  $domainIds: [UUID!]\n  $projectIds: [UUID!]\n  $limit: Int!\n) {\n  scopedContainerRegistryNamespaces(scope: {domainIds: $domainIds, projectIds: $projectIds}, filter: {isGlobal: false}, limit: $limit) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "772eb81a86f9b0f929210637aa199d46";

export default node;
