/**
 * @generated SignedSource<<616390eadfc5e581d9dff7f13406500b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelCardAccessLevel = "INTERNAL" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ScopedModelCardFilter = {
  AND?: ReadonlyArray<ScopedModelCardFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedModelCardFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedModelCardFilter> | null | undefined;
  accessLevel?: ModelCardAccessLevelEnumFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  author?: StringFilter | null | undefined;
  category?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  framework?: StringFilter | null | undefined;
  label?: StringFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  license?: StringFilter | null | undefined;
  modelVersion?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  task?: StringFilter | null | undefined;
  title?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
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
export type ModelCardAccessLevelEnumFilter = {
  equals?: ModelCardAccessLevel | null | undefined;
  in?: ReadonlyArray<ModelCardAccessLevel> | null | undefined;
  notEquals?: ModelCardAccessLevel | null | undefined;
  notIn?: ReadonlyArray<ModelCardAccessLevel> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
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
export type ModelCardOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ModelStoreListPageV2Query$variables = {
  filter?: ScopedModelCardFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ModelCardOrderBy> | null | undefined;
  projectId: string;
};
export type ModelStoreListPageV2Query$data = {
  readonly scopedModelCards: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"ModelStoreListPageV2_ModelCardFragment" | "WebMCPModelCardListToolsFragment">;
    }>;
    readonly totalCount: number;
  };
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
  "name": "projectId"
},
v5 = [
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
  },
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "projectIds.0",
            "variableName": "projectId"
          }
        ],
        "kind": "ListValue",
        "name": "projectIds"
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
  "name": "totalCount",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v8 = {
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
        "concreteType": "ModelCardPage",
        "kind": "LinkedField",
        "name": "scopedModelCards",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v7/*: any*/),
              (v8/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ModelStoreListPageV2_ModelCardFragment"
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
        "concreteType": "ModelCardPage",
        "kind": "LinkedField",
        "name": "scopedModelCards",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v7/*: any*/),
              (v8/*: any*/),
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
                    "name": "limit",
                    "value": 1
                  },
                  {
                    "kind": "Literal",
                    "name": "orderBy",
                    "value": [
                      {
                        "rank": "ASC"
                      }
                    ]
                  }
                ],
                "concreteType": "DeploymentRevisionPresetPage",
                "kind": "LinkedField",
                "name": "availablePresets",
                "plural": false,
                "selections": [
                  (v6/*: any*/)
                ],
                "storageKey": "availablePresets(limit:1,orderBy:[{\"rank\":\"ASC\"}])"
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
    "cacheID": "7b625cbf985f4da33b729bde0e4f6d4b",
    "id": null,
    "metadata": {},
    "name": "ModelStoreListPageV2Query",
    "operationKind": "query",
    "text": "query ModelStoreListPageV2Query(\n  $projectId: UUID!\n  $filter: ScopedModelCardFilter\n  $orderBy: [ModelCardOrderBy!]\n  $limit: Int!\n  $offset: Int!\n) {\n  scopedModelCards(scope: {projectIds: [$projectId]}, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      ...ModelStoreListPageV2_ModelCardFragment\n      ...WebMCPModelCardListToolsFragment\n    }\n  }\n}\n\nfragment ModelStoreListPageV2_ModelCardFragment on ModelCard {\n  name\n  title\n  task\n  author\n  updatedAt\n  createdAt\n  availablePresets(orderBy: [{rank: ASC}], limit: 1) {\n    totalCount\n  }\n}\n\nfragment WebMCPModelCardListToolsFragment on ModelCard {\n  entityId\n  name\n  title\n  task\n  author\n  createdAt\n  updatedAt\n}\n"
  }
};
})();

(node as any).hash = "b6a0f25351eeca8795a6d74615f932a7";

export default node;
