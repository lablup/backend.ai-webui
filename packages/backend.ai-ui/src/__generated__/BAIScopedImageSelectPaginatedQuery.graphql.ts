/**
 * @generated SignedSource<<e4a04e00534dc88d0456ae2e7cc4d122>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ImageDesiredState = "PURGED" | "%future added value";
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
export type ImageFilter = {
  accelerators?: StringFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  configDigest?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  customized?: boolean | null | undefined;
  desiredState?: ImageDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  image?: StringFilter | null | undefined;
  isLocal?: boolean | null | undefined;
  lastUsedAt?: DateTimeFilter | null | undefined;
  name?: StringFilter | null | undefined;
  namespaceId?: UUIDFilter | null | undefined;
  project?: StringFilter | null | undefined;
  registryHost?: StringFilter | null | undefined;
  state?: ImageStateEnumFilter | null | undefined;
  tag?: StringFilter | null | undefined;
  type?: ImageTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type ImageTypeEnumFilter = {
  equals?: ImageType | null | undefined;
  in?: ReadonlyArray<ImageType> | null | undefined;
  notEquals?: ImageType | null | undefined;
  notIn?: ReadonlyArray<ImageType> | null | undefined;
};
export type ImageDesiredStateEnumFilter = {
  equals?: ImageDesiredState | null | undefined;
  in?: ReadonlyArray<ImageDesiredState> | null | undefined;
  notEquals?: ImageDesiredState | null | undefined;
  notIn?: ReadonlyArray<ImageDesiredState> | null | undefined;
};
export type ImageStateEnumFilter = {
  equals?: ImageState | null | undefined;
  in?: ReadonlyArray<ImageState> | null | undefined;
  notEquals?: ImageState | null | undefined;
  notIn?: ReadonlyArray<ImageState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type ScopedImageFilter = {
  AND?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  accelerators?: StringFilter | null | undefined;
  aliases?: ImageAliasRelationFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  configDigest?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  customized?: boolean | null | undefined;
  desiredState?: ImageDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  image?: StringFilter | null | undefined;
  isLocal?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  lastUsedAt?: DateTimeFilter | null | undefined;
  name?: StringFilter | null | undefined;
  namespaceId?: UUIDFilter | null | undefined;
  project?: StringFilter | null | undefined;
  registryHost?: StringFilter | null | undefined;
  state?: ImageStateEnumFilter | null | undefined;
  tag?: StringFilter | null | undefined;
  type?: ImageTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type ImageAliasRelationFilter = {
  every?: ImageAliasFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ImageAliasFilter | null | undefined;
  some?: ImageAliasFilter | null | undefined;
};
export type ImageAliasFilter = {
  alias?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type BAIScopedImageSelectPaginatedQuery$variables = {
  filter?: ImageFilter | null | undefined;
  limit: number;
  namespaceIds: ReadonlyArray<string>;
  publicOffset: number;
  scopedFilter?: ScopedImageFilter | null | undefined;
  scopedOffset: number;
  skipScoped: boolean;
};
export type BAIScopedImageSelectPaginatedQuery$data = {
  readonly publicImages: {
    readonly items: ReadonlyArray<{
      readonly architecture: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedImages?: {
    readonly items: ReadonlyArray<{
      readonly architecture: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
    }>;
    readonly totalCount: number;
  };
};
export type BAIScopedImageSelectPaginatedQuery = {
  response: BAIScopedImageSelectPaginatedQuery$data;
  variables: BAIScopedImageSelectPaginatedQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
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
  "name": "publicOffset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scopedFilter"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scopedOffset"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipScoped"
},
v7 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v8 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v9 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  (v7/*: any*/),
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "publicOffset"
  },
  (v8/*: any*/)
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v15 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "BAIImageNodeSimpleTagV2Fragment"
      }
    ],
    "storageKey": null
  }
],
v16 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "scopedFilter"
  },
  (v7/*: any*/),
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "scopedOffset"
  },
  (v8/*: any*/),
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
v17 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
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
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIScopedImageSelectPaginatedQuery",
    "selections": [
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": null
      },
      {
        "condition": "skipScoped",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v16/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "scopedImages",
            "plural": false,
            "selections": (v15/*: any*/),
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
      (v3/*: any*/),
      (v5/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIScopedImageSelectPaginatedQuery",
    "selections": [
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
        "plural": false,
        "selections": (v17/*: any*/),
        "storageKey": null
      },
      {
        "condition": "skipScoped",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v16/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "scopedImages",
            "plural": false,
            "selections": (v17/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "7f37c87c489fd1cfd33525f4ba32f0d5",
    "id": null,
    "metadata": {},
    "name": "BAIScopedImageSelectPaginatedQuery",
    "operationKind": "query",
    "text": "query BAIScopedImageSelectPaginatedQuery(\n  $publicOffset: Int!\n  $scopedOffset: Int!\n  $limit: Int!\n  $filter: ImageFilter\n  $scopedFilter: ScopedImageFilter\n  $namespaceIds: [UUID!]!\n  $skipScoped: Boolean!\n) {\n  publicImages(offset: $publicOffset, limit: $limit, filter: $filter, orderBy: [{name: ASC}]) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      architecture\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n  }\n  scopedImages(scope: {containerRegistryNamespaceIds: $namespaceIds}, offset: $scopedOffset, limit: $limit, filter: $scopedFilter, orderBy: [{name: ASC}]) @skip(if: $skipScoped) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      architecture\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n"
  }
};
})();

(node as any).hash = "c05a820ec1e8b0a967c878e82cb88bce";

export default node;
