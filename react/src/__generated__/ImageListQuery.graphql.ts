/**
 * @generated SignedSource<<5d37b6f8855222764406c3a8decf74c0>>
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
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminImageFilter = {
  AND?: ReadonlyArray<AdminImageFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminImageFilter> | null | undefined;
  OR?: ReadonlyArray<AdminImageFilter> | null | undefined;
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
export type ImageOrderBy = {
  architecture?: OrderDirection | null | undefined;
  createdAt?: OrderDirection | null | undefined;
  image?: OrderDirection | null | undefined;
  lastUsedAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  registryHost?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ImageListQuery$variables = {
  adminFilter?: AdminImageFilter | null | undefined;
  limit: number;
  namespaceIds: ReadonlyArray<string>;
  offset: number;
  orderBy?: ReadonlyArray<ImageOrderBy> | null | undefined;
  scopedFilter?: ScopedImageFilter | null | undefined;
  useAdmin: boolean;
  useScoped: boolean;
};
export type ImageListQuery$data = {
  readonly adminImages?: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"ImageListRowsFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedImages?: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"ImageListRowsFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type ImageListQuery = {
  response: ImageListQuery$data;
  variables: ImageListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "adminFilter"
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
  "name": "offset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scopedFilter"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "useAdmin"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "useScoped"
},
v8 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v9 = {
  "kind": "Variable",
  "name": "offset",
  "variableName": "offset"
},
v10 = {
  "kind": "Variable",
  "name": "orderBy",
  "variableName": "orderBy"
},
v11 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "adminFilter"
  },
  (v8/*: any*/),
  (v9/*: any*/),
  (v10/*: any*/)
],
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v14 = [
  (v12/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v13/*: any*/),
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "ImageListRowsFragment"
      }
    ],
    "storageKey": null
  }
],
v15 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "scopedFilter"
  },
  (v8/*: any*/),
  (v9/*: any*/),
  (v10/*: any*/),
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
v16 = [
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
v17 = [
  (v12/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v13/*: any*/),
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
        "kind": "ScalarField",
        "name": "sizeBytes",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "isLocal",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "type",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "accelerators",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageLabel",
        "kind": "LinkedField",
        "name": "labels",
        "plural": true,
        "selections": (v16/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageLabelOverride",
        "kind": "LinkedField",
        "name": "labelOverrides",
        "plural": true,
        "selections": (v16/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageResourceLimit",
        "kind": "LinkedField",
        "name": "resourceLimits",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "slotName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "min",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "max",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": [
          {
            "kind": "Literal",
            "name": "limit",
            "value": 10
          }
        ],
        "concreteType": "ImageAliasPage",
        "kind": "LinkedField",
        "name": "aliases",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ImageAlias",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "alias",
                "storageKey": null
              },
              (v13/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "aliases(limit:10)"
      },
      {
        "alias": null,
        "args": [
          {
            "kind": "Literal",
            "name": "limit",
            "value": 1
          }
        ],
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "installedAgents",
        "plural": false,
        "selections": [
          (v12/*: any*/)
        ],
        "storageKey": "installedAgents(limit:1)"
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
      (v6/*: any*/),
      (v7/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ImageListQuery",
    "selections": [
      {
        "condition": "useAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "adminImages",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "useScoped",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v15/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "scopedImages",
            "plural": false,
            "selections": (v14/*: any*/),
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
      (v3/*: any*/),
      (v0/*: any*/),
      (v5/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/)
    ],
    "kind": "Operation",
    "name": "ImageListQuery",
    "selections": [
      {
        "condition": "useAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "adminImages",
            "plural": false,
            "selections": (v17/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "useScoped",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v15/*: any*/),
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
    "cacheID": "9d87345150c92a29e33a10b24b95000c",
    "id": null,
    "metadata": {},
    "name": "ImageListQuery",
    "operationKind": "query",
    "text": "query ImageListQuery(\n  $limit: Int!\n  $offset: Int!\n  $adminFilter: AdminImageFilter\n  $scopedFilter: ScopedImageFilter\n  $orderBy: [ImageOrderBy!]\n  $namespaceIds: [UUID!]!\n  $useAdmin: Boolean!\n  $useScoped: Boolean!\n) {\n  adminImages(filter: $adminFilter, orderBy: $orderBy, limit: $limit, offset: $offset) @include(if: $useAdmin) {\n    totalCount\n    items {\n      id\n      ...ImageListRowsFragment\n    }\n  }\n  scopedImages(scope: {containerRegistryNamespaceIds: $namespaceIds}, filter: $scopedFilter, orderBy: $orderBy, limit: $limit, offset: $offset) @include(if: $useScoped) {\n    totalCount\n    items {\n      id\n      ...ImageListRowsFragment\n    }\n  }\n}\n\nfragment AliasedImageTagTokensFragment on Image {\n  tag\n  labels {\n    key\n    value\n  }\n}\n\nfragment ImageListRowsFragment on Image {\n  id\n  entityId\n  name\n  registryHost\n  project\n  image\n  tag\n  architecture\n  configDigest\n  sizeBytes\n  isLocal\n  type\n  state\n  accelerators\n  labels {\n    key\n    value\n  }\n  labelOverrides {\n    key\n    value\n  }\n  resourceLimits {\n    slotName\n    min\n    max\n  }\n  aliases(limit: 10) {\n    items {\n      alias\n      id\n    }\n  }\n  installedAgents(limit: 1) {\n    totalCount\n  }\n  ...AliasedImageTagTokensFragment\n  ...ManageImageResourceLimitModal_image\n  ...ManageAppsModal_image\n}\n\nfragment ManageAppsModal_image on Image {\n  entityId\n  labels {\n    key\n    value\n  }\n  labelOverrides {\n    key\n    value\n  }\n}\n\nfragment ManageImageResourceLimitModal_image on Image {\n  entityId\n  labels {\n    key\n    value\n  }\n  labelOverrides {\n    key\n    value\n  }\n  resourceLimits {\n    slotName\n    min\n    max\n  }\n}\n"
  }
};
})();

(node as any).hash = "904f3293383f8182364b027ae4ca9644";

export default node;
