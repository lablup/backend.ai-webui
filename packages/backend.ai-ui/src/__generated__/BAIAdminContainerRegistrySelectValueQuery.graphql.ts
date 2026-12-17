/**
 * @generated SignedSource<<08212d44e99cbac23e808f5b1e4a6d35>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryNamespaceState = "PURGING" | "READY" | "%future added value";
export type ImageDesiredState = "PURGED" | "%future added value";
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
export type AdminContainerRegistryNamespaceFilter = {
  AND?: ReadonlyArray<AdminContainerRegistryNamespaceFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminContainerRegistryNamespaceFilter> | null | undefined;
  OR?: ReadonlyArray<AdminContainerRegistryNamespaceFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  desiredState?: ContainerRegistryNamespaceDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  hasWebhookSecret?: boolean | null | undefined;
  images?: ImageRelationFilter | null | undefined;
  isGlobal?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  namespace?: StringFilter | null | undefined;
  projects?: ProjectContainerRegistryRelationFilter | null | undefined;
  registryId?: UUIDFilter | null | undefined;
  state?: ContainerRegistryNamespaceStateEnumFilter | null | undefined;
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
export type ContainerRegistryNamespaceDesiredStateEnumFilter = {
  equals?: ContainerRegistryNamespaceDesiredState | null | undefined;
  in?: ReadonlyArray<ContainerRegistryNamespaceDesiredState> | null | undefined;
  notEquals?: ContainerRegistryNamespaceDesiredState | null | undefined;
  notIn?: ReadonlyArray<ContainerRegistryNamespaceDesiredState> | null | undefined;
};
export type ContainerRegistryNamespaceStateEnumFilter = {
  equals?: ContainerRegistryNamespaceState | null | undefined;
  in?: ReadonlyArray<ContainerRegistryNamespaceState> | null | undefined;
  notEquals?: ContainerRegistryNamespaceState | null | undefined;
  notIn?: ReadonlyArray<ContainerRegistryNamespaceState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type ImageRelationFilter = {
  every?: ImageFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ImageFilter | null | undefined;
  some?: ImageFilter | null | undefined;
};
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
export type ProjectContainerRegistryRelationFilter = {
  every?: ProjectContainerRegistryFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ProjectContainerRegistryFilter | null | undefined;
  some?: ProjectContainerRegistryFilter | null | undefined;
};
export type ProjectContainerRegistryFilter = {
  isDefault?: boolean | null | undefined;
  namespaceId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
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
export type BAIAdminContainerRegistrySelectValueQuery$variables = {
  limit: number;
  selectedFilter?: AdminContainerRegistryNamespaceFilter | null | undefined;
  skipSelected: boolean;
};
export type BAIAdminContainerRegistrySelectValueQuery$data = {
  readonly adminContainerRegistryNamespaces?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly namespace: string;
      readonly registry: {
        readonly registryName: string;
      } | null | undefined;
    }>;
  };
};
export type BAIAdminContainerRegistrySelectValueQuery = {
  response: BAIAdminContainerRegistrySelectValueQuery$data;
  variables: BAIAdminContainerRegistrySelectValueQuery$variables;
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
  "name": "selectedFilter"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSelected"
},
v3 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "selectedFilter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "namespace": "ASC"
      }
    ]
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "namespace",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryName",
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
    "name": "BAIAdminContainerRegistrySelectValueQuery",
    "selections": [
      {
        "condition": "skipSelected",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ContainerRegistryNamespacePage",
            "kind": "LinkedField",
            "name": "adminContainerRegistryNamespaces",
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
                  (v5/*: any*/),
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ContainerRegistry",
                    "kind": "LinkedField",
                    "name": "registry",
                    "plural": false,
                    "selections": [
                      (v7/*: any*/)
                    ],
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
    "name": "BAIAdminContainerRegistrySelectValueQuery",
    "selections": [
      {
        "condition": "skipSelected",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ContainerRegistryNamespacePage",
            "kind": "LinkedField",
            "name": "adminContainerRegistryNamespaces",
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
                  (v5/*: any*/),
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ContainerRegistry",
                    "kind": "LinkedField",
                    "name": "registry",
                    "plural": false,
                    "selections": [
                      (v7/*: any*/),
                      (v4/*: any*/)
                    ],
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
    "cacheID": "b8c19128cdd906728b74ecbe683a3aa3",
    "id": null,
    "metadata": {},
    "name": "BAIAdminContainerRegistrySelectValueQuery",
    "operationKind": "query",
    "text": "query BAIAdminContainerRegistrySelectValueQuery(\n  $selectedFilter: AdminContainerRegistryNamespaceFilter\n  $limit: Int!\n  $skipSelected: Boolean!\n) {\n  adminContainerRegistryNamespaces(orderBy: [{namespace: ASC}], filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {\n    items {\n      id\n      entityId\n      namespace\n      registry {\n        registryName\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3739556e780276273ce70ca844e996cc";

export default node;
