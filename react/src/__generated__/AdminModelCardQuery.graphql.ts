/**
 * @generated SignedSource<<62c1a54fb061a8490068841bee3ee278>>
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
export type AdminModelCardQuery$variables = {
  domainId: string;
  filter?: ScopedModelCardFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<ModelCardOrderBy> | null | undefined;
};
export type AdminModelCardQuery$data = {
  readonly scopedModelCards: {
    readonly items: ReadonlyArray<{
      readonly accessLevel: ModelCardAccessLevel;
      readonly category: string | null | undefined;
      readonly createdAt: string;
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly project: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
      readonly projectId: string;
      readonly task: string | null | undefined;
      readonly title: string | null | undefined;
      readonly updatedAt: string;
      readonly vfolder: {
        readonly id: string;
        readonly name: string;
        readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeIdenticonV2Fragment">;
      } | null | undefined;
      readonly vfolderId: string;
      readonly " $fragmentSpreads": FragmentRefs<"AdminModelCardSettingModalFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedProjects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type AdminModelCardQuery = {
  response: AdminModelCardQuery$data;
  variables: AdminModelCardQuery$variables;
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
  "fields": [
    {
      "items": [
        {
          "kind": "Variable",
          "name": "domainIds.0",
          "variableName": "domainId"
        }
      ],
      "kind": "ListValue",
      "name": "domainIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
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
  },
  (v5/*: any*/)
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
  "name": "name",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "concreteType": "Project",
  "kind": "LinkedField",
  "name": "project",
  "plural": false,
  "selections": [
    (v8/*: any*/),
    (v10/*: any*/)
  ],
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "accessLevel",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "updatedAt",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "title",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "category",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "task",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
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
    (v5/*: any*/)
  ],
  "concreteType": "ProjectPage",
  "kind": "LinkedField",
  "name": "scopedProjects",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v8/*: any*/),
        (v9/*: any*/),
        (v10/*: any*/)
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
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminModelCardQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ModelCardPage",
        "kind": "LinkedField",
        "name": "scopedModelCards",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "vfolder",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v10/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "VFolderNodeIdenticonV2Fragment"
                  }
                ],
                "storageKey": null
              },
              (v12/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              (v17/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "AdminModelCardSettingModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v20/*: any*/)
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
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminModelCardQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ModelCardPage",
        "kind": "LinkedField",
        "name": "scopedModelCards",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "vfolder",
                "plural": false,
                "selections": [
                  (v8/*: any*/),
                  (v10/*: any*/),
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              (v12/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              (v17/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "readme",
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
                "name": "modelVersion",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "description",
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
                "name": "framework",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "label",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "license",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v20/*: any*/)
    ]
  },
  "params": {
    "cacheID": "26d6fc5270ada69b263487c2012656f2",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardQuery",
    "operationKind": "query",
    "text": "query AdminModelCardQuery(\n  $filter: ScopedModelCardFilter\n  $orderBy: [ModelCardOrderBy!]\n  $limit: Int\n  $offset: Int\n  $domainId: UUID!\n) {\n  scopedModelCards(scope: {domainIds: [$domainId]}, filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      vfolderId\n      vfolder {\n        id\n        name\n        ...VFolderNodeIdenticonV2Fragment\n      }\n      projectId\n      project {\n        id\n        name\n      }\n      accessLevel\n      createdAt\n      updatedAt\n      title\n      category\n      task\n      ...AdminModelCardSettingModalFragment\n    }\n  }\n  scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {equals: MODEL_STORE}}, limit: 1) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n\nfragment AdminModelCardSettingModalFragment on ModelCard {\n  id\n  entityId\n  name\n  vfolderId\n  vfolder {\n    id\n    name\n    ...VFolderNodeIdenticonV2Fragment\n  }\n  projectId\n  readme\n  accessLevel\n  author\n  title\n  modelVersion\n  description\n  task\n  category\n  architecture\n  framework\n  label\n  license\n}\n\nfragment VFolderNodeIdenticonV2Fragment on VFolder {\n  entityId\n}\n"
  }
};
})();

(node as any).hash = "0abb88444faaf2ab552ce65a1bddad5e";

export default node;
