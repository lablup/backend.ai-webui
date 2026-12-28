/**
 * @generated SignedSource<<448bb0db73a3101ea153cd4f25a09ab7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelCardV2OrderField = "ACCESS_LEVEL" | "ARCHITECTURE" | "AUTHOR" | "CATEGORY" | "CREATED_AT" | "CREATOR_ID" | "DOMAIN_NAME" | "ENTITY_ID" | "LICENSE" | "MODEL_VERSION" | "NAME" | "PROJECT_ID" | "TASK" | "TITLE" | "UPDATED_AT" | "VFOLDER_ID" | "%future added value";
export type ModelCardV2Filter = {
  AND?: ReadonlyArray<ModelCardV2Filter> | null | undefined;
  NOT?: ReadonlyArray<ModelCardV2Filter> | null | undefined;
  OR?: ReadonlyArray<ModelCardV2Filter> | null | undefined;
  accessLevel?: StringFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  author?: StringFilter | null | undefined;
  category?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  domainName?: StringFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  license?: StringFilter | null | undefined;
  minResource?: ModelCardV2ResourceRequirementNestedFilter | null | undefined;
  modelVersion?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  storageHost?: StringFilter | null | undefined;
  task?: StringFilter | null | undefined;
  title?: StringFilter | null | undefined;
  updatedAt?: NullableDateTimeFilter | null | undefined;
  vfolderId?: UUIDFilter | null | undefined;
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
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type NullableDateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  isNull?: boolean | null | undefined;
  notEquals?: string | null | undefined;
};
export type ModelCardV2ResourceRequirementNestedFilter = {
  every?: ModelCardV2ResourceRequirementFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ModelCardV2ResourceRequirementFilter | null | undefined;
  some?: ModelCardV2ResourceRequirementFilter | null | undefined;
};
export type ModelCardV2ResourceRequirementFilter = {
  minQuantity?: DecimalFilter | null | undefined;
  slotName?: StringFilter | null | undefined;
};
export type DecimalFilter = {
  equals?: any | null | undefined;
  greaterThan?: any | null | undefined;
  greaterThanOrEqual?: any | null | undefined;
  lessThan?: any | null | undefined;
  lessThanOrEqual?: any | null | undefined;
  notEquals?: any | null | undefined;
};
export type ModelCardV2OrderBy = {
  direction?: string;
  field: ModelCardV2OrderField;
};
export type ModelStoreListPageV2Query$variables = {
  filter?: ModelCardV2Filter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ModelCardV2OrderBy> | null | undefined;
  userId: string;
};
export type ModelStoreListPageV2Query$data = {
  readonly scopedProjectsV2: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly id: string;
        readonly modelCards: {
          readonly count: number;
          readonly edges: ReadonlyArray<{
            readonly node: {
              readonly entityId: string;
              readonly id: string;
              readonly " $fragmentSpreads": FragmentRefs<"ModelStoreListPageV2_ModelCardV2Fragment" | "WebMCPModelCardListToolsFragment">;
            };
          }>;
        } | null | undefined;
      };
    }>;
  } | null | undefined;
};
export type ModelStoreListPageV2Query = {
  response: ModelStoreListPageV2Query$data;
  variables: ModelStoreListPageV2Query$variables;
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
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
},
v5 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true,
      "type": {
        "equals": "MODEL_STORE"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
    "fields": [
      {
        "items": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "value",
                "variableName": "userId"
              }
            ],
            "kind": "ObjectValue",
            "name": "user.0"
          }
        ],
        "kind": "ListValue",
        "name": "user"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = [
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
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v9 = {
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
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ModelStoreListPageV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "ProjectV2Connection",
        "kind": "LinkedField",
        "name": "scopedProjectsV2",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ProjectV2Edge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectV2",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": (v7/*: any*/),
                    "concreteType": "ModelCardV2Connection",
                    "kind": "LinkedField",
                    "name": "modelCards",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelCardV2Edge",
                        "kind": "LinkedField",
                        "name": "edges",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelCardV2",
                            "kind": "LinkedField",
                            "name": "node",
                            "plural": false,
                            "selections": [
                              (v6/*: any*/),
                              (v9/*: any*/),
                              {
                                "args": null,
                                "kind": "FragmentSpread",
                                "name": "ModelStoreListPageV2_ModelCardV2Fragment"
                              },
                              {
                                "args": null,
                                "kind": "FragmentSpread",
                                "name": "WebMCPModelCardListToolsFragment"
                              }
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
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
      (v4/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ModelStoreListPageV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "ProjectV2Connection",
        "kind": "LinkedField",
        "name": "scopedProjectsV2",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ProjectV2Edge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ProjectV2",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": (v7/*: any*/),
                    "concreteType": "ModelCardV2Connection",
                    "kind": "LinkedField",
                    "name": "modelCards",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelCardV2Edge",
                        "kind": "LinkedField",
                        "name": "edges",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelCardV2",
                            "kind": "LinkedField",
                            "name": "node",
                            "plural": false,
                            "selections": [
                              (v6/*: any*/),
                              (v9/*: any*/),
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
                                "concreteType": "ModelCardV2Metadata",
                                "kind": "LinkedField",
                                "name": "metadata",
                                "plural": false,
                                "selections": [
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "title",
                                    "storageKey": null
                                  },
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "task",
                                    "storageKey": null
                                  },
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "author",
                                    "storageKey": null
                                  }
                                ],
                                "storageKey": null
                              },
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "updatedAt",
                                "storageKey": null
                              },
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "createdAt",
                                "storageKey": null
                              },
                              {
                                "alias": null,
                                "args": [
                                  {
                                    "kind": "Literal",
                                    "name": "orderBy",
                                    "value": [
                                      {
                                        "direction": "ASC",
                                        "field": "RANK"
                                      }
                                    ]
                                  }
                                ],
                                "concreteType": "DeploymentRevisionPresetConnection",
                                "kind": "LinkedField",
                                "name": "availablePresets",
                                "plural": false,
                                "selections": [
                                  (v8/*: any*/)
                                ],
                                "storageKey": "availablePresets(orderBy:[{\"direction\":\"ASC\",\"field\":\"RANK\"}])"
                              }
                            ],
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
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
  },
  "params": {
    "cacheID": "be80c7e75ca775b6e94e94717c7b9b61",
    "id": null,
    "metadata": {},
    "name": "ModelStoreListPageV2Query",
    "operationKind": "query",
    "text": "query ModelStoreListPageV2Query(\n  $userId: UUID!\n  $filter: ModelCardV2Filter\n  $orderBy: [ModelCardV2OrderBy!]\n  $limit: Int!\n  $offset: Int!\n) {\n  scopedProjectsV2(scope: {user: [{value: $userId}]}, filter: {type: {equals: MODEL_STORE}, isActive: true}, limit: 1) {\n    edges {\n      node {\n        id\n        modelCards(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n          count\n          edges {\n            node {\n              id\n              entityId\n              ...ModelStoreListPageV2_ModelCardV2Fragment\n              ...WebMCPModelCardListToolsFragment\n            }\n          }\n        }\n      }\n    }\n  }\n}\n\nfragment ModelStoreListPageV2_ModelCardV2Fragment on ModelCardV2 {\n  name\n  metadata {\n    title\n    task\n    author\n  }\n  updatedAt\n  createdAt\n  availablePresets(orderBy: [{field: RANK, direction: \"ASC\"}]) {\n    count\n  }\n}\n\nfragment WebMCPModelCardListToolsFragment on ModelCardV2 {\n  entityId\n  name\n  metadata {\n    title\n    task\n    author\n  }\n  createdAt\n  updatedAt\n}\n"
  }
};
})();

(node as any).hash = "dc4d7dc134a65963cef17e0c27bb0fcc";

export default node;
