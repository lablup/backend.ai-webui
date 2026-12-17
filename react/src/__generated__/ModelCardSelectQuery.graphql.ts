/**
 * @generated SignedSource<<cdcddc8ab62447b8830b416496931834>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelCardAccessLevel = "INTERNAL" | "PUBLIC" | "%future added value";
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
export type ModelCardSelectQuery$variables = {
  filter?: ScopedModelCardFilter | null | undefined;
  limit: number;
  offset: number;
  projectId: string;
};
export type ModelCardSelectQuery$data = {
  readonly scopedModelCards: {
    readonly items: ReadonlyArray<{
      readonly availablePresets: {
        readonly totalCount: number;
      };
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly title: string | null | undefined;
      readonly vfolderId: string;
    }>;
    readonly totalCount: number;
  };
};
export type ModelCardSelectQuery = {
  response: ModelCardSelectQuery$data;
  variables: ModelCardSelectQuery$variables;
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
  "name": "projectId"
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": [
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
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "createdAt": "DESC"
          }
        ]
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
    "concreteType": "ModelCardPage",
    "kind": "LinkedField",
    "name": "scopedModelCards",
    "plural": false,
    "selections": [
      (v4/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "ModelCard",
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
            "name": "vfolderId",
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
              (v4/*: any*/)
            ],
            "storageKey": "availablePresets(limit:1,orderBy:[{\"rank\":\"ASC\"}])"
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
    "name": "ModelCardSelectQuery",
    "selections": (v5/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v3/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ModelCardSelectQuery",
    "selections": (v5/*: any*/)
  },
  "params": {
    "cacheID": "8a5c64700bec13cb43d67d5639159834",
    "id": null,
    "metadata": {},
    "name": "ModelCardSelectQuery",
    "operationKind": "query",
    "text": "query ModelCardSelectQuery(\n  $projectId: UUID!\n  $filter: ScopedModelCardFilter\n  $limit: Int!\n  $offset: Int!\n) {\n  scopedModelCards(scope: {projectIds: [$projectId]}, filter: $filter, orderBy: [{createdAt: DESC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      vfolderId\n      title\n      availablePresets(orderBy: [{rank: ASC}], limit: 1) {\n        totalCount\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0574275583da1ee5ce48ef5ed8c21f53";

export default node;
