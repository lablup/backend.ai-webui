/**
 * @generated SignedSource<<ec6565b322ea0a15a2e4912338e31179>>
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
  projectIds?: ReadonlyArray<string> | null | undefined;
};
export type launcherImagesNamespacesQuery$data = {
  readonly scopedContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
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
    "cacheID": "de1a0b29501dd95024015f1562a2bc7a",
    "id": null,
    "metadata": {},
    "name": "launcherImagesNamespacesQuery",
    "operationKind": "query",
    "text": "query launcherImagesNamespacesQuery(\n  $domainIds: [UUID!]\n  $projectIds: [UUID!]\n  $limit: Int!\n) {\n  scopedContainerRegistryNamespaces(scope: {domainIds: $domainIds, projectIds: $projectIds}, filter: {isGlobal: false}, limit: $limit) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6e971dcdc069d942765b9f3600f3e81a";

export default node;
