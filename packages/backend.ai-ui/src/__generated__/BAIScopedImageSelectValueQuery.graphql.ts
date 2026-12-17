/**
 * @generated SignedSource<<8c1f2c4a6a2869f45cce1c83b81ee5da>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIScopedImageSelectValueQuery$variables = {
  ids?: ReadonlyArray<string> | null | undefined;
  limit: number;
  namespaceIds: ReadonlyArray<string>;
  skipScoped: boolean;
  skipSelected: boolean;
};
export type BAIScopedImageSelectValueQuery$data = {
  readonly publicImages?: {
    readonly items: ReadonlyArray<{
      readonly architecture: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
  readonly scopedImages?: {
    readonly items: ReadonlyArray<{
      readonly architecture: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIScopedImageSelectValueQuery = {
  response: BAIScopedImageSelectValueQuery$data;
  variables: BAIScopedImageSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ids"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "namespaceIds"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipScoped"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSelected"
},
v5 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "ids"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v6 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v7 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v8 = [
  {
    "condition": "skipSelected",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          (v5/*: any*/),
          (v6/*: any*/)
        ],
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
        "plural": false,
        "selections": (v7/*: any*/),
        "storageKey": null
      }
    ]
  },
  {
    "condition": "skipScoped",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          (v5/*: any*/),
          (v6/*: any*/),
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "containerRegistryNamespaceIds",
                "variableName": "namespaceIds"
              }
            ],
            "kind": "ObjectValue",
            "name": "scope"
          }
        ],
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "scopedImages",
        "plural": false,
        "selections": (v7/*: any*/),
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIScopedImageSelectValueQuery",
    "selections": (v8/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/),
      (v4/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIScopedImageSelectValueQuery",
    "selections": (v8/*: any*/)
  },
  "params": {
    "cacheID": "0af500420f37859bdebd154385a22d63",
    "id": null,
    "metadata": {},
    "name": "BAIScopedImageSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIScopedImageSelectValueQuery(\n  $ids: [UUID!]\n  $namespaceIds: [UUID!]!\n  $limit: Int!\n  $skipSelected: Boolean!\n  $skipScoped: Boolean!\n) {\n  publicImages(filter: {entityId: {in: $ids}}, limit: $limit) @skip(if: $skipSelected) {\n    items {\n      id\n      entityId\n      name\n      architecture\n    }\n  }\n  scopedImages(scope: {containerRegistryNamespaceIds: $namespaceIds}, filter: {entityId: {in: $ids}}, limit: $limit) @skip(if: $skipScoped) {\n    items {\n      id\n      entityId\n      name\n      architecture\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "16073b173bfd530c8cb360c1c1ce5c11";

export default node;
