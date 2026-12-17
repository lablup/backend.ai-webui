/**
 * @generated SignedSource<<5ab2d665ed90b78f7d5ed70d1bdcddaf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useStartSessionNamespacesQuery$variables = {
  projectIds: ReadonlyArray<string>;
};
export type useStartSessionNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type useStartSessionNamespacesQuery = {
  response: useStartSessionNamespacesQuery$data;
  variables: useStartSessionNamespacesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectIds"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isGlobal": false
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useStartSessionNamespacesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/)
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
    "name": "useStartSessionNamespacesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/),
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
    "cacheID": "be0de3db59dd607a077a4ae0d0a5a415",
    "id": null,
    "metadata": {},
    "name": "useStartSessionNamespacesQuery",
    "operationKind": "query",
    "text": "query useStartSessionNamespacesQuery(\n  $projectIds: [UUID!]!\n) {\n  scopedContainerRegistryNamespaces(scope: {projectIds: $projectIds}, filter: {isGlobal: false}, limit: 100) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f47a0f42ad76f563b7cb8b789076d1f9";

export default node;
