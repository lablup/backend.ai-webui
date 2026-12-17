/**
 * @generated SignedSource<<f509a251b59d3976799dc85a2326c2e3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type CustomizedImageListQuery$variables = {
  limit: number;
  namespaceIds: ReadonlyArray<string>;
  skipScoped: boolean;
  userId: string;
};
export type CustomizedImageListQuery$data = {
  readonly publicImages: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"CustomizedImageListRowFragment">;
    }>;
  };
  readonly scopedImages?: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"CustomizedImageListRowFragment">;
    }>;
  };
};
export type CustomizedImageListQuery = {
  response: CustomizedImageListQuery$data;
  variables: CustomizedImageListQuery$variables;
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
  "name": "namespaceIds"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipScoped"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
},
v4 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "equals",
          "variableName": "userId"
        }
      ],
      "kind": "ObjectValue",
      "name": "creatorId"
    },
    {
      "kind": "Literal",
      "name": "customized",
      "value": true
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v5 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v6 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "createdAt": "DESC"
    }
  ]
},
v7 = [
  (v4/*: any*/),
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
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v9 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/),
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "CustomizedImageListRowFragment"
      }
    ],
    "storageKey": null
  }
],
v10 = [
  (v4/*: any*/),
  (v5/*: any*/),
  (v6/*: any*/)
],
v11 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/),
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
        "name": "registryHost",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "project",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "image",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "tag",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "configDigest",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageLabel",
        "kind": "LinkedField",
        "name": "labels",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "key",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "value",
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
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "CustomizedImageListQuery",
    "selections": [
      {
        "condition": "skipScoped",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "scopedImages",
            "plural": false,
            "selections": (v9/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "alias": null,
        "args": (v10/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
        "plural": false,
        "selections": (v9/*: any*/),
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v3/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "CustomizedImageListQuery",
    "selections": [
      {
        "condition": "skipScoped",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "scopedImages",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "alias": null,
        "args": (v10/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "292957ec2914a8830db0d9c7b1dc6624",
    "id": null,
    "metadata": {},
    "name": "CustomizedImageListQuery",
    "operationKind": "query",
    "text": "query CustomizedImageListQuery(\n  $namespaceIds: [UUID!]!\n  $userId: UUID!\n  $limit: Int!\n  $skipScoped: Boolean!\n) {\n  scopedImages(scope: {containerRegistryNamespaceIds: $namespaceIds}, filter: {customized: true, creatorId: {equals: $userId}}, orderBy: [{createdAt: DESC}], limit: $limit) @skip(if: $skipScoped) {\n    items {\n      id\n      ...CustomizedImageListRowFragment\n    }\n  }\n  publicImages(filter: {customized: true, creatorId: {equals: $userId}}, orderBy: [{createdAt: DESC}], limit: $limit) {\n    items {\n      id\n      ...CustomizedImageListRowFragment\n    }\n  }\n}\n\nfragment AliasedImageTagTokensFragment on Image {\n  tag\n  labels {\n    key\n    value\n  }\n}\n\nfragment CustomizedImageListRowFragment on Image {\n  id\n  entityId\n  name\n  registryHost\n  project\n  image\n  tag\n  architecture\n  configDigest\n  labels {\n    key\n    value\n  }\n  ...AliasedImageTagTokensFragment\n}\n"
  }
};
})();

(node as any).hash = "78afcab8dcdec3d500390fa7eafe8144";

export default node;
