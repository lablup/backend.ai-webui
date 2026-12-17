/**
 * @generated SignedSource<<1ee75791427e0b257fa5ce25a4e2e040>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryNamespaceDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryNamespaceState = "PURGING" | "READY" | "%future added value";
export type ImageDesiredState = "PURGED" | "%future added value";
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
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
export type ContainerRegistryNamespaceOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  isGlobal?: OrderDirection | null | undefined;
  namespace?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ContainerRegistryListQuery$variables = {
  domainId: string;
  filter?: AdminContainerRegistryNamespaceFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ContainerRegistryNamespaceOrderBy> | null | undefined;
  relationLimit: number;
};
export type ContainerRegistryListQuery$data = {
  readonly adminContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly isGlobal: boolean;
      readonly namespace: string;
      readonly projects: {
        readonly items: ReadonlyArray<{
          readonly id: string;
          readonly project: {
            readonly id: string;
            readonly name: string;
          } | null | undefined;
        }>;
        readonly totalCount: number;
      };
      readonly registry: {
        readonly credentials: {
          readonly items: ReadonlyArray<{
            readonly entityId: string;
            readonly id: string;
            readonly name: string;
            readonly secretFields: ReadonlyArray<string>;
            readonly settings: unknown;
            readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryCredentialModalFragment">;
          }>;
        };
        readonly entityId: string;
        readonly id: string;
        readonly namespaces: {
          readonly totalCount: number;
        };
        readonly registryName: string;
        readonly type: string;
        readonly url: string;
        readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryServerModalFragment">;
      } | null | undefined;
      readonly registryId: string;
      readonly state: ContainerRegistryNamespaceState;
      readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryNamespaceModalFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly adminDomainContainerRegistries: {
    readonly items: ReadonlyArray<{
      readonly containerRegistryId: string;
      readonly id: string;
    }>;
  };
};
export type ContainerRegistryListQuery = {
  response: ContainerRegistryListQuery$data;
  variables: ContainerRegistryListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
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
  "name": "relationLimit"
},
v6 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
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
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "namespace",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isGlobal",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryName",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v17 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v18 = {
  "alias": null,
  "args": (v17/*: any*/),
  "concreteType": "ContainerRegistryNamespacePage",
  "kind": "LinkedField",
  "name": "namespaces",
  "plural": false,
  "selections": [
    (v7/*: any*/)
  ],
  "storageKey": "namespaces(limit:1)"
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "settings",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "secretFields",
  "storageKey": null
},
v22 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v23 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "fields": [
            {
              "kind": "Variable",
              "name": "equals",
              "variableName": "domainId"
            }
          ],
          "kind": "ObjectValue",
          "name": "domainId"
        }
      ],
      "kind": "ObjectValue",
      "name": "filter"
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "relationLimit"
    }
  ],
  "concreteType": "DomainContainerRegistryPage",
  "kind": "LinkedField",
  "name": "adminDomainContainerRegistries",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "DomainContainerRegistry",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v8/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "containerRegistryId",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "adminContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistry",
                "kind": "LinkedField",
                "name": "registry",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v18/*: any*/),
                  {
                    "alias": null,
                    "args": (v17/*: any*/),
                    "concreteType": "CredentialPage",
                    "kind": "LinkedField",
                    "name": "credentials",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Credential",
                        "kind": "LinkedField",
                        "name": "items",
                        "plural": true,
                        "selections": [
                          (v8/*: any*/),
                          (v9/*: any*/),
                          (v19/*: any*/),
                          (v20/*: any*/),
                          (v21/*: any*/),
                          {
                            "args": null,
                            "kind": "FragmentSpread",
                            "name": "ContainerRegistryCredentialModalFragment"
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "credentials(limit:1)"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "ContainerRegistryServerModalFragment"
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v22/*: any*/),
                "concreteType": "ProjectContainerRegistryPage",
                "kind": "LinkedField",
                "name": "projects",
                "plural": false,
                "selections": [
                  (v7/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ProjectContainerRegistry",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Project",
                        "kind": "LinkedField",
                        "name": "project",
                        "plural": false,
                        "selections": [
                          (v8/*: any*/),
                          (v19/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "projects(limit:100)"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ContainerRegistryNamespaceModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v23/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v0/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Operation",
    "name": "ContainerRegistryListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "adminContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ContainerRegistry",
                "kind": "LinkedField",
                "name": "registry",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v14/*: any*/),
                  (v15/*: any*/),
                  (v16/*: any*/),
                  (v18/*: any*/),
                  {
                    "alias": null,
                    "args": (v17/*: any*/),
                    "concreteType": "CredentialPage",
                    "kind": "LinkedField",
                    "name": "credentials",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Credential",
                        "kind": "LinkedField",
                        "name": "items",
                        "plural": true,
                        "selections": [
                          (v8/*: any*/),
                          (v9/*: any*/),
                          (v19/*: any*/),
                          (v20/*: any*/),
                          (v21/*: any*/),
                          (v16/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "credentials(limit:1)"
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "sslVerify",
                    "storageKey": null
                  },
                  (v20/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v22/*: any*/),
                "concreteType": "ProjectContainerRegistryPage",
                "kind": "LinkedField",
                "name": "projects",
                "plural": false,
                "selections": [
                  (v7/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ProjectContainerRegistry",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Project",
                        "kind": "LinkedField",
                        "name": "project",
                        "plural": false,
                        "selections": [
                          (v8/*: any*/),
                          (v19/*: any*/),
                          (v16/*: any*/),
                          (v13/*: any*/)
                        ],
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "projectId",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "projects(limit:100)"
              },
              (v20/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v23/*: any*/)
    ]
  },
  "params": {
    "cacheID": "de3602a956982ad5a273a89b523fe7bf",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryListQuery(\n  $filter: AdminContainerRegistryNamespaceFilter\n  $orderBy: [ContainerRegistryNamespaceOrderBy!]\n  $limit: Int!\n  $offset: Int!\n  $domainId: UUID!\n  $relationLimit: Int!\n) {\n  adminContainerRegistryNamespaces(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      registryId\n      namespace\n      isGlobal\n      state\n      registry {\n        id\n        entityId\n        registryName\n        url\n        type\n        namespaces(limit: 1) {\n          totalCount\n        }\n        credentials(limit: 1) {\n          items {\n            id\n            entityId\n            name\n            settings\n            secretFields\n            ...ContainerRegistryCredentialModalFragment\n          }\n        }\n        ...ContainerRegistryServerModalFragment\n      }\n      projects(limit: 100) {\n        totalCount\n        items {\n          id\n          project {\n            id\n            name\n          }\n        }\n      }\n      ...ContainerRegistryNamespaceModalFragment\n    }\n  }\n  adminDomainContainerRegistries(filter: {domainId: {equals: $domainId}}, limit: $relationLimit) {\n    items {\n      id\n      containerRegistryId\n    }\n  }\n}\n\nfragment ContainerRegistryCredentialModalFragment on Credential {\n  entityId\n  name\n  type\n  settings\n  secretFields\n}\n\nfragment ContainerRegistryNamespaceModalFragment on ContainerRegistryNamespace {\n  entityId\n  registryId\n  namespace\n  settings\n  registry {\n    registryName\n    id\n  }\n  projects(limit: 100) {\n    items {\n      projectId\n      project {\n        type\n        state\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment ContainerRegistryServerModalFragment on ContainerRegistry {\n  entityId\n  registryName\n  url\n  type\n  sslVerify\n  settings\n  namespaces(limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "0de91a43e5c87e53eac7e038f92a1e70";

export default node;
